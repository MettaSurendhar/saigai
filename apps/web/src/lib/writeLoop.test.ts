import { describe, expect, it } from "vitest";
import { writeLoop, type Stroke } from "./writeLoop";

const strokes: Stroke[] = [
  { length: 300, group: "letters" },
  { length: 100, group: "letters" },
  { length: 250, group: "hand" },
  { length: 50, group: "hand" },
];
const visible = (frames: Keyframe[]) => [frames[1]?.offset, frames[4]?.offset] as [number, number];

describe("writeLoop", () => {
  const loop = writeLoop(strokes);

  it("gives every stroke increasing offsets from 0 to 1, hidden at both ends", () => {
    for (const frames of loop) {
      const offsets = frames.map((f) => f.offset as number);
      expect(offsets).toEqual([...offsets].sort((a, b) => a - b));
      expect([offsets[0], offsets.at(-1)]).toEqual([0, 1]);
      expect(frames[0]?.strokeDashoffset).toBe(frames.at(-1)?.strokeDashoffset);
    }
  });

  it("unwrites the letters completely before the hand starts", () => {
    const lettersEnd = Math.max(...loop.slice(0, 2).map((f) => visible(f)[1]));
    const handStart = Math.min(...loop.slice(2).map((f) => visible(f)[0]));
    expect(lettersEnd).toBeLessThan(handStart);
  });

  it("writes strokes in order and unwrites them in reverse", () => {
    const [first, second] = loop.slice(0, 2).map(visible);
    expect(first![0]).toBeLessThan(second![0]);
    expect(first![1]).toBeGreaterThan(second![1]);
  });
});
