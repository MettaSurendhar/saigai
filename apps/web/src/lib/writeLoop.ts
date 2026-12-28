export type Stroke = { length: number; group: "letters" | "hand" };
const HIDDEN = 1.02; // just past the full length, so round line ends do not leave a dot

/** When each group is written, held, then unwritten, as fractions of one loop. */
const PHASES = { letters: { write: [0.01, 0.2], unwrite: [0.36, 0.48] }, hand: { write: [0.51, 0.72], unwrite: [0.87, 0.98] } } as const;

/** Keyframes that write strokes one after another, hold, and unwrite them in reverse. The two groups never overlap. */
export function writeLoop(strokes: Stroke[]): Keyframe[][] {
  return strokes.map((stroke, i) => {
    const total = strokes.reduce((sum, s) => (s.group === stroke.group ? sum + s.length : sum), 0);
    const before = strokes.slice(0, i).reduce((sum, s) => (s.group === stroke.group ? sum + s.length : sum), 0);
    const { write, unwrite } = PHASES[stroke.group];
    const at = ([from, to]: readonly [number, number], done: number) => from + (to - from) * (done / total);
    const frames: [number, number][] = [
      [0, HIDDEN],
      [at(write, before), HIDDEN],
      [at(write, before + stroke.length), 0],
      [at(unwrite, total - before - stroke.length), 0],
      [at(unwrite, total - before), HIDDEN],
      [1, HIDDEN],
    ];
    return frames.map(([offset, strokeDashoffset]) => ({ offset, strokeDashoffset }));
  });
}
