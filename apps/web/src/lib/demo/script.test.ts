import { describe, expect, it } from "vitest";
import { ASK, CUES, DEMO_MS, STEPS, captionsAt, narrationAt, questionAt, shotAt, stepAt, takeAt, videoAt, voiceAt } from "./script";

describe("demo script", () => {
  it("walks through every step in order", () => {
    expect(STEPS.map((s) => stepAt(s.at))).toEqual([0, 1, 2, 3, 4]);
    expect(stepAt(DEMO_MS)).toBe(4);
    STEPS.forEach((s) => expect(narrationAt(s.at)).not.toBe(""));
  });

  it("has no signing and no voice while the audience asks and the presenter reads", () => {
    for (let t = 52_500; t <= DEMO_MS; t += 100) expect([videoAt(t), voiceAt(t)]).toEqual([undefined, undefined]);
  });

  it("moves from the presenter to the audience in the middle of a spoken line", () => {
    expect([shotAt(45_900), shotAt(46_100)]).toEqual(["presenting", "watching"]);
    expect(voiceAt(46_100)).toBeDefined();
  });

  it("captions a line on the phone only once it is spoken", () => {
    const [first] = CUES;
    expect(captionsAt(first!.speak - 1)).toHaveLength(0);
    expect(captionsAt(first!.speak)).toHaveLength(1);
  });

  it("keeps the video inside the 46 s clip and running during the take", () => {
    for (let t = 0; t <= DEMO_MS; t += 100) expect(videoAt(t) ?? 0).toBeLessThan(46);
    expect(takeAt(12_000).phase).toBe("signing");
    expect(videoAt(12_000)).toBeGreaterThan(34);
  });

  it("shows the whole question before it is sent", () => {
    expect(questionAt(ASK.sent - 1)?.text).toMatch(/child\?$/);
    expect(questionAt(DEMO_MS)?.sent).toBe(true);
  });
});
