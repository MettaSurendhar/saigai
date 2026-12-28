import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { VoiceQueue, type Speech } from "./voiceQueue";

let t0 = 0;
function setup({ delay = 1000, speechMs = 2000, fail = false } = {}) {
  const events: string[] = [];
  const rates: number[] = [];
  const heardAfter = new Map<string, number>();
  const statuses = new Map<string, string[]>();
  const queue = new VoiceQueue(
    {
      synthesize: async (text): Promise<Speech> => {
        if (fail) throw Object.assign(new Error("boom"), { code: "quota_exceeded" });
        return { mp3: Buffer.from(text), durationMs: speechMs };
      },
      onLine: (line) => {
        statuses.set(line.id, [...(statuses.get(line.id) ?? []), line.status]);
        if (line.status === "speaking") heardAfter.set(line.id, Date.now() - line.createdAt);
      },
      onPlay: (line, _mp3, rate) => {
        events.push(`play ${line.id}`);
        rates.push(rate);
      },
      onStop: () => events.push("stop"),
      onError: (code) => events.push(`error ${code}`),
      rate: () => 1,
    },
    delay,
  );
  const add = (id: string) =>
    queue.add({ id, rawText: id, text: id, changes: [], slideIndex: 0, createdAt: Date.now() });
  const last = (id: string) => statuses.get(id)?.at(-1);
  return { queue, events, rates, heardAfter, statuses, add, last };
}

beforeEach(() => {
  vi.useFakeTimers();
  t0 = Date.now();
});
afterEach(() => vi.useRealTimers());

describe("VoiceQueue", () => {
  it("waits for the send delay, then plays in order and marks lines spoken", async () => {
    const { add, events, last, statuses } = setup();
    add("a");
    add("b");
    await vi.advanceTimersByTimeAsync(999);
    expect(events).toEqual([]);
    expect(last("a")).toBe("pending");
    await vi.advanceTimersByTimeAsync(1);
    expect(events).toEqual(["play a", "play b"]);
    expect(last("a")).toBe("speaking");
    expect(last("b")).toBe("pending");
    await vi.advanceTimersByTimeAsync(2000);
    expect(last("a")).toBe("spoken");
    expect(last("b")).toBe("speaking");
    await vi.advanceTimersByTimeAsync(2000);
    expect(statuses.get("b")).toEqual(["pending", "speaking", "spoken"]);
    expect(Date.now() - t0).toBe(5000);
  });

  it("records the delay from line:final to play", async () => {
    const { add, queue } = setup({ delay: 500 });
    add("a");
    await vi.advanceTimersByTimeAsync(500);
    expect(queue.lines[0]?.delayMs).toBe(500);
  });

  it("drops a line during the send delay; it is never played", async () => {
    const { add, queue, events, last } = setup();
    add("a");
    expect(queue.drop("a")).toBe(true);
    await vi.advanceTimersByTimeAsync(5000);
    expect(events).toEqual([]);
    expect(last("a")).toBe("dropped");
    expect(queue.drop("a")).toBe(false);
  });

  it("hold in queue mode stops audio, keeps lines, and releases them in order", async () => {
    const { add, queue, events, last } = setup();
    add("a");
    await vi.advanceTimersByTimeAsync(1000); // a is speaking
    add("b");
    add("c");
    queue.setHold(true, "queue");
    expect(events).toEqual(["play a", "stop"]);
    expect(last("a")).toBe("held");
    await vi.advanceTimersByTimeAsync(3000);
    expect(last("b")).toBe("held");
    expect(last("c")).toBe("held");
    queue.setHold(false);
    await vi.advanceTimersByTimeAsync(0);
    expect(events).toEqual(["play a", "stop", "play a", "play b", "play c"]);
  });

  it("hold in drop mode drops the cut line and new lines", async () => {
    const { add, queue, events, last } = setup();
    add("a");
    await vi.advanceTimersByTimeAsync(1000);
    queue.setHold(true, "drop");
    add("b");
    await vi.advanceTimersByTimeAsync(2000);
    queue.setHold(false);
    add("c");
    await vi.advanceTimersByTimeAsync(1000);
    expect(last("a")).toBe("dropped");
    expect(last("b")).toBe("dropped");
    expect(events).toEqual(["play a", "stop", "play c"]);
  });

  it("speaks held lines before a newer line that is still in its send delay", async () => {
    const { add, queue, events } = setup();
    queue.setHold(true, "queue");
    add("a");
    await vi.advanceTimersByTimeAsync(1500);
    add("b");
    await vi.advanceTimersByTimeAsync(200);
    queue.setHold(false);
    await vi.advanceTimersByTimeAsync(0);
    expect(events).toEqual(["stop", "play a"]); // at once, not after b's delay
    await vi.advanceTimersByTimeAsync(1000);
    expect(events).toEqual(["stop", "play a", "play b"]);
  });

  it("catches up after a hold instead of staying behind for the rest of the talk", async () => {
    const { queue, add, rates, heardAfter } = setup({ speechMs: 4300 });
    // Steady signing: a 4.3 s line every 4.5 s, with a 9 s hold.
    for (let i = 0; i < 24; i++) {
      add(`l${i}`);
      if (i === 3) queue.setHold(true, "queue");
      if (i === 5) queue.setHold(false);
      await vi.advanceTimersByTimeAsync(4500);
    }
    const heard = (i: number) => heardAfter.get(`l${i}`) ?? Infinity;
    expect(heard(1)).toBe(1000);
    expect(heard(5)).toBeGreaterThan(5000);
    expect(heard(22)).toBeLessThan(3500);
    // The number the presenter sees is the delay people really hear.
    expect(queue.lines[5]?.delayMs).toBeCloseTo(heard(5), -1);
    expect(Math.max(...rates)).toBeLessThanOrEqual(1.3);
    expect(rates[0]).toBe(1);
  });

  it("ignores a repeated line id", async () => {
    const { add, events } = setup();
    add("a");
    add("a");
    await vi.advanceTimersByTimeAsync(1000);
    expect(events).toEqual(["play a"]);
  });

  it("reports speech errors and drops the line", async () => {
    const { add, events, last } = setup({ fail: true });
    add("a");
    await vi.advanceTimersByTimeAsync(1000);
    expect(events).toEqual(["error quota_exceeded"]);
    expect(last("a")).toBe("dropped");
  });
});
