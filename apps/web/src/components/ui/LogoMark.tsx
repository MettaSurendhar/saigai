import { useId, type ReactNode } from "react";
import { BODY, LETTERS, VIEW_BOX } from "./logoPaths";

type Props = { size?: number; className?: string; children?: ReactNode };

/**
 * The Saigai mark: a solid fist with lines cut out of it. Decorative: always shown beside the name or a title.
 * Use it at 32 px or larger; the favicon has a simpler cut. Children replace the cut lines (black paths).
 */
export function LogoMark({ size = 44, className = "text-plum-9 dark:text-plum-11", children }: Props) {
  const id = useId();
  return (
    <svg viewBox={VIEW_BOX} width={size} height={size} aria-hidden="true" className={`shrink-0 ${className}`} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <mask id={id} maskUnits="userSpaceOnUse" x="-20" y="-20" width="170" height="160">
        <rect x="-20" y="-20" width="170" height="160" fill="#fff" />
        <g stroke="#000" strokeWidth="7">{children ?? LETTERS.map((d) => <path key={d} d={d} />)}</g>
      </mask>
      <g mask={`url(#${id})`} stroke="currentColor" strokeWidth="25">
        {LETTERS.map((d) => <path key={d} d={d} />)}
        <path d={BODY} fill="currentColor" stroke="none" />
      </g>
    </svg>
  );
}
