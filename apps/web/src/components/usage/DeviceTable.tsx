import type { UsageDevice, UsageReport } from "@signstage/shared";
import { visitorId } from "../../lib/visitor";
import { DEVICE_LABELS, duration, num, screenLabel } from "./labels";

const when = (t: number) => new Date(t).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
const nameOf = (d: Pick<UsageDevice, "type" | "os" | "browser">) => [d.type && (DEVICE_LABELS[d.type] ?? d.type), d.os, d.browser].filter(Boolean).join(", ") || "Unknown device";
const usedAs = (d: UsageDevice) => (d.presenter && d.audience ? "Presenter, audience" : d.presenter ? "Presenter" : d.audience ? "Audience" : "Looked around");

type Props = { people: UsageDevice[]; leftOut: UsageReport["leftOut"]; total: number; timeSince?: number; busy: boolean; onCounted: (id: string, counted: boolean) => void };

/** One row per browser: what it is, how long it was used and what for. */
export function DeviceTable({ people, leftOut, total, timeSince, busy, onCounted }: Props) {
  const mine = visitorId().toLowerCase();
  const id = (v: string) => <code className="text-sm text-muted">{v.slice(0, 8)}{v === mine && <b className="ml-1.5 font-sans text-plum-11">this browser</b>}</code>;
  return (
    <section className="card p-5 sm:p-6" aria-labelledby="devices-title">
      <h2 id="devices-title" className="text-lg font-bold">Devices</h2>
      <p className="mb-3 text-sm text-muted">
        One row for each browser, most recent first. The same person on a phone and a laptop counts twice.{" "}
        {timeSince ? `Time has been measured since ${when(timeSince)}.` : "Time will appear once someone uses this version."}
      </p>
      {people.length > 0 && (
        <div className="max-h-[480px] overflow-auto" tabIndex={0} role="region" aria-label="Devices">
          <table className="w-full min-w-[980px] text-left text-[15px]">
            <thead className="sticky top-0 bg-surface text-sm text-muted">
              <tr>{["Device", "Last used", "Time used", "Days", "Used as", "Takes", "Live sessions", "Lines", "Questions", "Time zone"].map((h) => <th key={h} scope="col" className="py-2 pr-3 font-semibold">{h}</th>)}<th><span className="sr-only">Count</span></th></tr>
            </thead>
            <tbody className="tabular-nums">
              {people.map((d) => (
                <tr key={d.id} className="border-t border-line align-top">
                  <td className="py-2 pr-3">{nameOf(d)}<span className="block">{id(d.id)}</span></td>
                  <td className="py-2 pr-3 whitespace-nowrap">{when(d.last)}</td>
                  <td className="py-2 pr-3 font-semibold whitespace-nowrap">{d.seconds ? duration(d.seconds) : "–"}</td>
                  <td className="py-2 pr-3">{num(d.days)}</td>
                  <td className="py-2 pr-3">{usedAs(d)}</td>
                  <td className="py-2 pr-3">{num(d.takes)}</td>
                  <td className="py-2 pr-3">{num(d.liveSessions)}</td>
                  <td className="py-2 pr-3">{num(d.lines)}</td>
                  <td className="py-2 pr-3">{num(d.questions)}</td>
                  <td className="py-2 pr-3 text-sm text-muted">{d.tz?.replace(/_/g, " ") ?? "Unknown"}</td>
                  <td className="py-2"><button type="button" className="btn btn-sm whitespace-nowrap" disabled={busy} aria-label={`Don't count ${nameOf(d)}, ${d.id.slice(0, 8)}`} onClick={() => onCounted(d.id, false)}>Don&apos;t count</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {total > people.length && <p className="mt-2 text-sm text-muted">Showing the latest {num(people.length)} of {num(total)}. The CSV has them all.</p>}
      <h3 className="mt-5 font-bold">Not counted</h3>
      <p className="text-sm text-muted">Your own test devices, left out of every number here. Nothing is deleted.</p>
      {leftOut.length === 0 ? <p className="mt-2 text-[15px]">None yet. Press Don&apos;t count next to your own browser and phone.</p> : (
        <ul className="mt-2 grid gap-2">
          {leftOut.map((d) => (
            <li key={d.id} className="flex flex-wrap items-center gap-3 border-t border-line pt-2 text-[15px]">
              <span className="min-w-0 flex-1">{nameOf(d)} {id(d.id)}</span>
              <button type="button" className="btn btn-sm" disabled={busy} aria-label={`Count ${nameOf(d)}, ${d.id.slice(0, 8)} again`} onClick={() => onCounted(d.id, true)}>Count again</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** How long people spent on each screen. */
export function ScreenTimes({ screens }: { screens: UsageReport["screens"] }) {
  if (screens.length === 0) return null;
  return (
    <section className="card p-5 sm:p-6" aria-labelledby="screens-title">
      <h2 id="screens-title" className="text-lg font-bold">Time by screen</h2>
      <p className="mb-2 text-sm text-muted">Only while the page is open in front and someone is there.</p>
      <table className="w-full text-left text-[15px] tabular-nums">
        <thead className="text-sm text-muted"><tr><th scope="col" className="py-1.5 font-semibold">Screen</th><th scope="col" className="text-right font-semibold">Time</th><th scope="col" className="text-right font-semibold">Devices</th></tr></thead>
        <tbody>{screens.map((s) => <tr key={s.name} className="border-t border-line"><td className="py-1.5">{screenLabel(s.name)}</td><td className="text-right font-semibold">{duration(s.seconds)}</td><td className="text-right">{num(s.devices)}</td></tr>)}</tbody>
      </table>
    </section>
  );
}
