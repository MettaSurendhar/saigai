import type { PresentationSummary } from "@signstage/shared";
import { TalkActions } from "./talks/TalkActions";

const edited = (iso: string) => {
  const d = new Date(iso);
  const today = new Date().toDateString() === d.toDateString();
  return today ? `today, ${d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}` : d.toLocaleDateString([], { month: "short", day: "numeric" });
};

/** One talk on the home page: how far along it is, and what to do next. */
export function PresentationCard({ talk, onDelete }: { talk: PresentationSummary; onDelete: (talk: PresentationSummary) => void }) {
  const { title, slideCount, dictionarySize, updatedAt } = talk;
  const done = slideCount === 0 ? 0 : dictionarySize === 0 ? 1 : 2;
  return (
    <li className="card flex flex-col gap-4 p-5 sm:p-6">
      <div className="flex min-w-0 items-center gap-3">
        <span className="talk-avatar" aria-hidden="true">{[...title][0]?.toUpperCase()}</span>
        <div className="min-w-0">
          <h3 className="truncate text-xl font-bold">{title}</h3>
          <p className="text-[15px] text-muted">
            {slideCount === 1 ? "1 slide" : `${slideCount} slides`}, {dictionarySize === 1 ? "1 fix" : `${dictionarySize} fixes`} learned, edited {edited(updatedAt)}
          </p>
        </div>
      </div>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <p className="flex items-center gap-3 text-[15px] text-muted">
          <span className="talk-dots" aria-hidden="true">{[0, 1, 2].map((i) => <i key={i} className={i < done ? "on" : ""} />)}</span>
          {["Next: add slides", "Next: rehearse", "Ready to go live"][done]}
        </p>
        <TalkActions talk={talk} onDelete={onDelete} />
      </div>
    </li>
  );
}
