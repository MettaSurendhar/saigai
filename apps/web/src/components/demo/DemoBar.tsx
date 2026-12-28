import { DEMO_MS, STEPS, narrationAt, stepAt } from "../../lib/demo/script";
import { Icon } from "../ui/Icon";

type Props = { t: number; playing: boolean; onPlaying: (playing: boolean) => void; onSeek: (t: number) => void };
const SOURCE = "https://commons.wikimedia.org/wiki/File:Deaf_culture_intro.webm";

/** What is happening now, the steps (press one to jump), and the footage credit. */
export function DemoBar({ t, playing, onPlaying, onSeek }: Props) {
  const current = stepAt(t);
  return (
    <footer className="border-t border-line bg-surface px-3 pt-3 pb-[max(10px,env(safe-area-inset-bottom))] sm:px-6">
      <div className="demo-bar mx-auto grid max-w-[1180px] gap-1.5">
        <div className="flex items-center gap-3">
          <button type="button" className="btn btn-primary btn-icon shrink-0" aria-label={playing ? "Pause demo" : "Play demo"} onClick={() => (t >= DEMO_MS ? onSeek(0) : onPlaying(!playing))}>
            <Icon name={playing ? "pause" : "play"} />
          </button>
          <p aria-live="polite" className="flex min-h-[2.6em] flex-1 items-center text-[17px] leading-[1.3] font-semibold text-heading sm:text-xl">{narrationAt(t)}</p>
        </div>
        <ol className="grid grid-cols-5 gap-1.5 sm:gap-2.5">
          {STEPS.map((s, i) => {
            const end = STEPS[i + 1]?.at ?? DEMO_MS;
            const done = Math.max(0, Math.min(1, (t - s.at) / (end - s.at)));
            return (
              <li key={s.name}>
                <button type="button" aria-current={i === current ? "step" : undefined} onClick={() => onSeek(s.at)}
                  className={`grid min-h-11 w-full content-center gap-1.5 rounded-lg text-center text-[13px] sm:text-sm ${i === current ? "font-bold text-heading" : "text-muted hover:text-ink"}`}>
                  <span className="h-1.5 overflow-hidden rounded-full bg-plum-4"><span className="block h-full origin-left bg-plum-9" style={{ transform: `scaleX(${done})` }} /></span>
                  {s.name}
                </button>
              </li>
            );
          })}
        </ol>
        <p className="text-center text-xs leading-snug max-sm:text-[11px] text-muted">
          Real IRIS 5 output, shortened. Video: <a href={SOURCE} target="_blank" rel="noreferrer" className="underline underline-offset-2">Tyler Hetu</a>, <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer" className="underline underline-offset-2">CC BY 3.0</a>
        </p>
      </div>
    </footer>
  );
}
