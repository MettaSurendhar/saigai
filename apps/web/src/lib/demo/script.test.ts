import { describe, expect, it } from "vitest";
import { CUES, DEMO_MS, HOLD, STEPS, captionsAt, linesAt, narrationAt, questionAt, stepAt, takeAt, videoAt, voiceAt } from "./script";

describe("demo script", () => {
  it("walks through every step in order", () => {
    expect(STEPS.map((s) => stepAt(s.at))).toEqual([0, 1, 2, 3, 4]);
    expect(stepAt(DEMO_MS)).toBe(4);
    STEPS.forEach((s) => expect(narrationAt(s.at)).not.toBe(""));
  });

  it("is silent while the voice is on hold, then speaks the waiting line", () => {
    for (let t = HOLD.from; t < HOLD.to; t += 100) expect(voiceAt(t)).toBeUndefined();
    expect(linesAt(HOLD.to - 1).at(-1)?.status).toBe("held");
    expect(linesAt(55_000).at(-1)?.status).toBe("speaking");
  });

  it("captions a line on the phone only once it is spoken", () => {
    const [first] = CUES;
    expect(captionsAt(first!.speak - 1)).toHaveLength(0);
    expect(captionsAt(first!.speak)).toHaveLength(1);
    expect(linesAt(DEMO_MS).every((l) => l.status === "spoken")).toBe(true);
  });

  it("keeps the video inside the 46 s clip and running during the take", () => {
    for (let t = 0; t <= DEMO_MS; t += 100) expect(videoAt(t) ?? 0).toBeLessThan(46);
    expect(takeAt(12_000).phase).toBe("signing");
    expect(videoAt(12_000)).toBeGreaterThan(34);
  });

  it("shows the whole question before it is sent", () => {
    expect(questionAt(64_400)?.text).toMatch(/child\?$/);
    expect(questionAt(DEMO_MS)?.final).toBe(true);
  });
});
