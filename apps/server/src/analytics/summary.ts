import type { UsageCount as Count, UsageDevice, UsageEvent, UsageReport } from "@signstage/shared";

const TEAM = "team";
const PRESENTER_EVENTS = new Set(["talk_created", "rehearse_take", "correction_saved", "slides_uploaded", "voice_preview", "live_start", "listen_mode", "sign_speak_session"]);

/** Recorded by the server when the admin leaves a browser out of the counts, or counts it again. */
export const NOT_COUNTED = "not_counted";
/** The app reports about every two minutes, so one report can never be longer than this. */
const MAX_REPORT_SECONDS = 150;
const MAX_DEVICES = 200;

const secondsOf = (e: UsageEvent) => (e.type === "time_spent" ? Math.min(MAX_REPORT_SECONDS, Math.max(0, Number(e.props?.seconds) || 0)) : 0);
const dayOf = (t: number) => new Date(t).toISOString().slice(0, 10);
const isPresenting = (e: UsageEvent) => e.role === "presenter" || PRESENTER_EVENTS.has(e.type);
const isAudience = (e: UsageEvent) => e.role === "audience" || e.type === "audience_join";
const isLiveSession = (e: UsageEvent) => e.type === "sign_speak_session" && e.props?.purpose === "presenter";

/** Splits off the browsers the admin left out. Give it all events: the choice can be older than the period. */
export function splitCounted(events: UsageEvent[]): { counted: UsageEvent[]; leftOut: UsageReport["leftOut"] } {
  const skip = new Set<string>();
  for (const e of events) {
    if (e.type !== NOT_COUNTED) continue;
    if (e.props?.on === false) skip.delete(e.v);
    else skip.add(e.v);
  }
  const out = new Map<string, UsageReport["leftOut"][number]>();
  for (const e of events) {
    if (!skip.has(e.v)) continue;
    const old = out.get(e.v);
    const device = e.device ?? old;
    out.set(e.v, { id: e.v, type: device?.type, os: device?.os, browser: device?.browser, last: e.type === NOT_COUNTED ? (old?.last ?? e.t) : e.t });
  }
  return { counted: events.filter((e) => e.type !== NOT_COUNTED && !skip.has(e.v)), leftOut: [...out.values()].sort((a, b) => b.last - a.last) };
}

/** One row per browser, most recently used first. */
function devicesOf(events: UsageEvent[]): UsageDevice[] {
  const rows = new Map<string, UsageDevice & { on: Set<string> }>();
  for (const e of events) {
    let r = rows.get(e.v);
    if (!r) {
      r = { id: e.v, presenter: false, audience: false, first: e.t, last: e.t, days: 0, seconds: 0, takes: 0, liveSessions: 0, lines: 0, questions: 0, on: new Set() };
      rows.set(e.v, r);
    }
    r.first = Math.min(r.first, e.t);
    r.last = Math.max(r.last, e.t);
    r.on.add(dayOf(e.t));
    if (e.device) Object.assign(r, { type: e.device.type, os: e.device.os, browser: e.device.browser, tz: e.device.tz ?? r.tz });
    if (isPresenting(e)) r.presenter = true;
    if (isAudience(e)) r.audience = true;
    r.seconds += secondsOf(e);
    if (e.type === "rehearse_take") r.takes++;
    if (isLiveSession(e)) r.liveSessions++;
    if (e.type === "line_voiced") r.lines++;
    if (e.type === "question_sent") r.questions++;
  }
  return [...rows.values()].map(({ on, ...r }) => ({ ...r, days: on.size })).sort((a, b) => b.last - a.last);
}

function screensOf(events: UsageEvent[]): UsageReport["screens"] {
  const map = new Map<string, { seconds: number; devices: Set<string> }>();
  for (const e of events) {
    if (e.type !== "time_spent") continue;
    const name = String(e.props?.page ?? "");
    const entry = map.get(name) ?? { seconds: 0, devices: new Set<string>() };
    entry.seconds += secondsOf(e);
    entry.devices.add(e.v);
    map.set(name, entry);
  }
  return [...map].map(([name, s]) => ({ name, seconds: s.seconds, devices: s.devices.size })).sort((a, b) => b.seconds - a.seconds);
}

function countBy(events: UsageEvent[], key: (e: UsageEvent) => string | undefined): Count[] {
  const map = new Map<string, { events: number; devices: Set<string> }>();
  for (const e of events) {
    const k = key(e);
    if (!k) continue;
    const entry = map.get(k) ?? { events: 0, devices: new Set<string>() };
    entry.events++;
    if (e.v !== TEAM) entry.devices.add(e.v);
    map.set(k, entry);
  }
  return [...map].map(([name, c]) => ({ name, events: c.events, devices: c.devices.size })).sort((a, b) => b.devices - a.devices || b.events - a.events);
}

/** Totals, daily activity, feature use, time and devices for a period. Give it all events: it picks the period. */
export function summarize(all: UsageEvent[], from: number, to: number): UsageReport {
  const { counted: events, leftOut } = splitCounted(all);
  const inRange = events.filter((e) => e.t >= from && e.t <= to);
  // "team" is the admin using a passcode: shown in events, never counted as a user's device.
  const people = inRange.filter((e) => e.v !== TEAM);
  const devices = new Set(people.map((e) => e.v));
  const presenters = new Set(people.filter(isPresenting).map((e) => e.v));
  const audience = new Set(people.filter(isAudience).map((e) => e.v));
  // Latest known device facts per device, for the device mix.
  const deviceOf = new Map<string, UsageEvent>();
  for (const e of people) if (e.device) deviceOf.set(e.v, e);
  const deviceEvents = [...deviceOf.values()];

  const days: { day: string; devices: number; events: number }[] = [];
  for (let t = Date.UTC(new Date(from).getUTCFullYear(), new Date(from).getUTCMonth(), new Date(from).getUTCDate()); t <= to; t += 86_400_000) {
    const day = new Date(t).toISOString().slice(0, 10);
    const ofDay = inRange.filter((e) => new Date(e.t).toISOString().slice(0, 10) === day);
    days.push({ day, devices: new Set(ofDay.filter((e) => e.v !== TEAM).map((e) => e.v)).size, events: ofDay.length });
  }
  const deviceRows = devicesOf(people);
  const count = (type: string) => inRange.filter((e) => e.type === type).length;

  return {
    from,
    to,
    totals: {
      devices: devices.size,
      presenters: presenters.size,
      audience: audience.size,
      events: inRange.length,
      liveSessions: inRange.filter(isLiveSession).length,
      linesVoiced: count("line_voiced"),
      questions: count("question_received"),
      cameBack: deviceRows.filter((d) => d.days > 1).length,
      seconds: deviceRows.reduce((sum, d) => sum + d.seconds, 0),
    },
    byDay: days,
    features: countBy(inRange.filter((e) => e.type !== "page_view" && e.type !== "time_spent"), (e) => e.type),
    deviceTypes: countBy(deviceEvents, (e) => e.device?.type),
    os: countBy(deviceEvents, (e) => e.device?.os),
    browsers: countBy(deviceEvents, (e) => e.device?.browser),
    recent: inRange.filter((e) => e.type !== "time_spent").slice(-50).reverse(),
    people: deviceRows.slice(0, MAX_DEVICES),
    screens: screensOf(people),
    timeSince: events.find((e) => e.type === "time_spent")?.t,
    leftOut,
  };
}
