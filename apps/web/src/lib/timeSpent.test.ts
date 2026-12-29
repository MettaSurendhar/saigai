import { describe, expect, it } from "vitest";
import { TimeSpent } from "./timeSpent";

const run = (page: string) => {
  const sent: [string, number][] = [];
  const timer = new TimeSpent((p, s) => sent.push([p, s]), page, 0);
  let now = 0;
  const wait = (seconds: number, visible = true) => {
    for (let i = 0; i < seconds; i++) timer.tick(visible, (now += 1000));
  };
  return { sent, timer, wait, now: () => now };
};

describe("TimeSpent", () => {
  it("adds up time for each screen and reports every two minutes", () => {
    const t = run("/");
    t.wait(20);
    t.timer.open("/p/:id/live", t.now());
    t.wait(99);
    expect(t.sent).toEqual([]);
    t.wait(1);
    expect(t.sent).toEqual([["/", 20], ["/p/:id/live", 100]]);
  });

  it("stops when the tab is hidden, or nobody has touched the page for a minute", () => {
    const t = run("/");
    t.wait(30, false);
    t.wait(50);
    t.timer.send();
    expect(t.sent).toEqual([["/", 29]]);
  });

  it("keeps counting a live talk without any touch, and never the usage page", () => {
    const t = run("/r/:code");
    t.wait(110);
    t.timer.open("/usage", t.now());
    t.wait(5);
    t.timer.send();
    expect(t.sent).toEqual([["/r/:code", 110]]);
  });

  it("treats /demo/ and /demo as one screen, and sends nothing when there is nothing", () => {
    const t = run("/");
    t.timer.send();
    t.timer.open("/demo/", t.now());
    t.wait(3);
    t.timer.send();
    expect(t.sent).toEqual([["/demo", 3]]);
  });
});
