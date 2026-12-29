import path from "node:path";
import { describe, expect, it } from "vitest";
import { tempDir } from "../store/testing";
import { EventLog } from "./eventLog";
import { summarize } from "./summary";

const DAY = 86_400_000;
const t0 = Date.UTC(2026, 11, 20, 12);
const phone = { type: "mobile" as const, os: "iOS", browser: "Safari" };
const laptop = { type: "desktop" as const, os: "Windows", browser: "Chrome" };

describe("EventLog", () => {
  it("appends to daily files and reads a period back", async () => {
    const dir = path.join(await tempDir(), "usage");
    const log = new EventLog(dir);
    log.record({ t: t0, type: "page_view", v: "a" });
    log.record({ t: t0 + DAY, type: "live_start", v: "a" });
    log.record({ t: t0 + 2 * DAY, type: "audience_join", v: "b" });
    expect((await log.read()).map((e) => e.type)).toEqual(["page_view", "live_start", "audience_join"]);
    expect((await log.read(t0 + DAY)).map((e) => e.type)).toEqual(["live_start", "audience_join"]);
  });
});

describe("summarize", () => {
  it("counts devices, presenters, audience, features and the device mix", () => {
    const events = [
      { t: t0, type: "page_view", v: "a", device: laptop },
      { t: t0, type: "talk_created", v: "a" },
      { t: t0, type: "sign_speak_session", v: "a", props: { purpose: "presenter" } },
      { t: t0 + DAY, type: "audience_join", v: "b", role: "audience" as const, device: phone },
      { t: t0 + DAY, type: "audience_join", v: "c", role: "audience" as const, device: phone },
      { t: t0 + DAY, type: "line_voiced", v: "a" },
      { t: t0 + DAY, type: "question_received", v: "b" },
    ];
    const report = summarize(events, t0 - DAY, t0 + DAY);
    expect(report.totals).toEqual({ devices: 3, presenters: 1, audience: 2, events: 7, liveSessions: 1, linesVoiced: 1, questions: 1, cameBack: 1, seconds: 0 });
    expect(report.byDay.map((d) => d.devices)).toEqual([0, 1, 3]);
    expect(report.features.find((f) => f.name === "audience_join")).toEqual({ name: "audience_join", events: 2, devices: 2 });
    expect(report.features.some((f) => f.name === "page_view")).toBe(false);
    expect(report.deviceTypes).toEqual([{ name: "mobile", events: 2, devices: 2 }, { name: "desktop", events: 1, devices: 1 }]);
    expect(report.recent[0]?.type).toBe("question_received");
  });

  it("adds up time for each device and screen, and never trusts a huge report", () => {
    const events = [
      { t: t0, type: "time_spent", v: "a", device: laptop, props: { page: "/", seconds: 40 } },
      { t: t0 + DAY, type: "time_spent", v: "a", props: { page: "/p/:id/live", seconds: 120 } },
      { t: t0 + DAY, type: "time_spent", v: "b", device: phone, role: "audience" as const, props: { page: "/r/:code", seconds: 999_999 } },
      { t: t0 + DAY, type: "time_spent", v: "b", props: { page: "/r/:code", seconds: -5 } },
    ];
    const report = summarize(events, t0 - DAY, t0 + DAY);
    expect(report.totals).toMatchObject({ seconds: 310, cameBack: 1 });
    expect(report.people.find((d) => d.id === "a")).toMatchObject({ seconds: 160, days: 2, os: "Windows", audience: false });
    expect(report.screens).toEqual([{ name: "/r/:code", seconds: 150, devices: 1 }, { name: "/p/:id/live", seconds: 120, devices: 1 }, { name: "/", seconds: 40, devices: 1 }]);
    expect(report.timeSince).toBe(t0);
    expect(report.features).toEqual([]);
    expect(report.recent).toEqual([]);
  });

  it("leaves the owner's browsers out, even when that was chosen before the period, and can count them again", () => {
    const events = [
      { t: t0 - 9 * DAY, type: "not_counted", v: "me", props: { on: true } },
      { t: t0, type: "talk_created", v: "me", device: laptop },
      { t: t0, type: "page_view", v: "a", device: phone },
    ];
    const report = summarize(events, t0 - DAY, t0 + DAY);
    expect(report.totals).toMatchObject({ devices: 1, presenters: 0, events: 1 });
    expect(report.leftOut).toEqual([{ id: "me", type: "desktop", os: "Windows", browser: "Chrome", last: t0 }]);
    const again = summarize([...events, { t: t0 + 1, type: "not_counted", v: "me", props: { on: false } }], t0 - DAY, t0 + DAY);
    expect(again.totals.devices).toBe(2);
    expect(again.leftOut).toEqual([]);
  });

  it("shows the admin's own events but never counts them as a device", () => {
    const events = [
      { t: t0, type: "page_view", v: "team", device: laptop },
      { t: t0, type: "voice_preview", v: "team" },
      { t: t0, type: "page_view", v: "a", device: phone },
    ];
    const report = summarize(events, t0 - 1, t0 + 1);
    expect(report.totals).toMatchObject({ devices: 1, presenters: 0, events: 3 });
    expect(report.byDay[0]?.devices).toBe(1);
    expect(report.deviceTypes).toEqual([{ name: "mobile", events: 1, devices: 1 }]);
    expect(report.features).toEqual([{ name: "voice_preview", events: 1, devices: 0 }]);
    expect(report.recent).toHaveLength(3);
  });
});
