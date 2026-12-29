import { flush, track } from "./analytics";

/** Reported about this often, so little is lost if the browser is closed without warning. */
const REPORT_EVERY_S = 120;
/** With no touch, key or scroll for this long, nobody is there. */
const AWAY_MS = 60_000;
/** Signing, listening and watching need no touching, so these screens count while they are visible. */
const HANDS_FREE = new Set(["/p/:id/live", "/r/:code", "/r/:code/screen", "/demo"]);

/** Adds up seconds of real use for each screen: visible, and someone is there. */
export class TimeSpent {
  private seconds = new Map<string, number>();
  private sinceReport = 0;
  private lastTouch: number;

  constructor(private readonly report: (page: string, seconds: number) => void, private page: string, now: number) {
    this.lastTouch = now;
  }

  touch(now: number): void {
    this.lastTouch = now;
  }

  open(page: string, now: number): void {
    this.page = page.replace(/(.)\/$/, "$1");
    this.touch(now);
  }

  /** Call once a second. */
  tick(visible: boolean, now: number): void {
    const here = visible && this.page !== "/usage" && (HANDS_FREE.has(this.page) || now - this.lastTouch < AWAY_MS);
    if (here) this.seconds.set(this.page, (this.seconds.get(this.page) ?? 0) + 1);
    if (++this.sinceReport >= REPORT_EVERY_S) this.send();
  }

  send(): void {
    this.sinceReport = 0;
    for (const [page, seconds] of this.seconds) this.report(page, seconds);
    this.seconds.clear();
  }
}

let current: TimeSpent | undefined;

/** Tells the timer which screen is open. */
export function timeOn(page: string): void {
  current?.open(page, Date.now());
}

/** Starts measuring time in the app. Returns a function that stops it. */
export function measureTime(page: string): () => void {
  const timer = new TimeSpent((name, seconds) => track("time_spent", { page: name, seconds }), page, Date.now());
  current = timer;
  const touched = () => timer.touch(Date.now());
  const hidden = () => {
    if (document.visibilityState !== "hidden") return touched();
    timer.send();
    flush();
  };
  const clock = setInterval(() => timer.tick(document.visibilityState === "visible", Date.now()), 1000);
  const touches = ["pointerdown", "keydown", "scroll"] as const;
  for (const name of touches) window.addEventListener(name, touched, { passive: true, capture: true });
  document.addEventListener("visibilitychange", hidden);
  return () => {
    clearInterval(clock);
    timer.send();
    for (const name of touches) window.removeEventListener(name, touched, { capture: true });
    document.removeEventListener("visibilitychange", hidden);
    current = undefined;
  };
}
