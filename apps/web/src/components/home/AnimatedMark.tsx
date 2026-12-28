import { useId } from "react";
import { LogoMark } from "../ui/LogoMark";

// A closed fist, the ASL handshape for S. Redrawn from a public domain chart (Wikimedia Commons, Sign_language_S.svg).
const HAND = "M72 404C72 346 50 292 34 224 20 168 22 120 62 96 74 88 86 84 97 84 98 60 118 47 140 47 148 47 153 49 158 53 161 26 173 13 197 13H214C233 13 243 22 245 40 254 38 268 40 282 45 301 51 307 63 305 84L301 118C305 150 319 170 319 196 319 232 262 285 240 322 224 350 216 372 214 404Z";
const LINES = "M99 86 113 180M158 54V88C160 120 156 150 157 182M245 40 238 72M56 178C62 214 100 222 113 182 118 216 150 216 157 182 164 200 186 200 194 172M300 118C286 92 264 80 238 84 226 60 206 42 186 48 166 55 168 84 184 104 200 124 222 136 242 138 226 156 218 182 224 214M130 240C130 284 156 322 198 324";

/** The logo and the real handshape it is drawn from, turning into each other. Still (logo only) when not playing. */
export function AnimatedMark({ playing }: { playing: boolean }) {
  const id = useId();
  return (
    <span className={`mark-swap ${playing ? "is-playing" : ""}`} aria-hidden="true">
      <LogoMark size={104} className="mark-logo text-white" draw={playing} />
      <svg viewBox="0 0 336 414" className="mark-hand" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="336" height="414">
          <rect width="336" height="414" fill="#fff" />
          <path d={LINES} stroke="#000" strokeWidth="12" />
        </mask>
        <g transform="translate(336 0) scale(-1 1)"><path d={HAND} fill="#fff" mask={`url(#${id})`} /></g>
      </svg>
    </span>
  );
}
