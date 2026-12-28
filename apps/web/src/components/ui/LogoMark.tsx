import { useId } from "react";

// The joined Tamil syllable சை, drawn so its strokes are the knuckles, thumb and palm of a closed fist (ASL "S").
const AI = "M8 48A8.5 8.5 0 1 1 16.5 57C10 57 7 50 7 38 7 24 13 15 25 15 38 15 45 25 45 40 45 51 43 57 38 57 33 57 31 51 31 40 31 20 38 9 50 9 62 9 68.5 19 68.5 34V66";
const SA = "M68.5 34Q68.5 10 80 10 91.5 10 91.5 26V88Q91.5 104.5 75 104.5H26A15 15 0 0 1 26 74.5L108 61.5";
const TOP = "M80 10H95Q108 10 108 23V37";
const BODY = "M20 22L42 12H62L84 12H108V58H98L92 98H18V78L16 60z";

/** The Seigai mark. Decorative: always shown beside the name or a page title. Use it at 32 px or larger; the favicon has a simpler cut. `draw` writes the letters once. */
export function LogoMark({ size = 44, className = "text-plum-9 dark:text-plum-11", draw = false }: { size?: number; className?: string; draw?: boolean }) {
  const id = useId();
  return (
    <svg viewBox="-6 -4 127 122" width={size} height={size} aria-hidden="true" className={`shrink-0 ${className}`} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <mask id={id} maskUnits="userSpaceOnUse" x="-20" y="-20" width="170" height="160">
        <rect x="-20" y="-20" width="170" height="160" fill="#fff" />
        {[AI, SA, TOP].map((d, i) => (
          <path key={d} d={d} stroke="#000" strokeWidth="7" pathLength={draw ? 1 : undefined} className={draw ? "draw" : undefined} style={draw ? { animationDelay: `${0.5 + i * 0.7}s` } : undefined} />
        ))}
      </mask>
      <g mask={`url(#${id})`} stroke="currentColor" strokeWidth="25">
        <path d={AI} />
        <path d={SA} />
        <path d={TOP} />
        <path d={BODY} fill="currentColor" stroke="none" />
      </g>
    </svg>
  );
}
