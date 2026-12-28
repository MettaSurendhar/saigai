import { useEffect, useRef } from "react";
import { writeLoop, type Stroke } from "../../lib/writeLoop";
import { LogoMark } from "../ui/LogoMark";
import { HAND, LETTERS } from "../ui/logoPaths";

const LOOP_MS = 12_000;

/** The solid fist stays; inside it சை is written and unwritten, then a hand is drawn and undrawn. Like a GIF, it loops for good; with reduced motion it is the plain logo. */
export function AnimatedMark({ className }: { className?: string }) {
  const lines = useRef<SVGGElement>(null);
  useEffect(() => {
    if (!lines.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const paths = [...lines.current.querySelectorAll("path")];
    const strokes = paths.map((p, i): Stroke => ({ length: p.getTotalLength(), group: i < LETTERS.length ? "letters" : "hand" }));
    const frames = writeLoop(strokes);
    const running = paths.map((p, i) => p.animate(frames[i] ?? [], { duration: LOOP_MS, iterations: Infinity }));
    return () => running.forEach((a) => a.cancel());
  }, []);

  return (
    <LogoMark className={className}>
      <g ref={lines}>
        {[...LETTERS, ...HAND].map((d, i) => (
          <path key={d} d={d} pathLength={1} strokeDasharray="1.02" strokeDashoffset={i < LETTERS.length ? 0 : 1.02} />
        ))}
      </g>
    </LogoMark>
  );
}
