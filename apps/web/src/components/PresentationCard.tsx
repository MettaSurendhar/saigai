import type { PresentationSummary } from "@signstage/shared";
import { TalkActions } from "./talks/TalkActions";

const edited = (iso: string) => {
  const d = new Date(iso);
  const today = new Date().toDateString() === d.toDateString();
  return today ? `today, ${d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}` : d.toLocaleDateString([], { month: "short", day: "numeric" });
};

/** One talk on the home page: how prepared it is. Every talk can go live, rehearsed or not. */
export function PresentationCard({ talk, onDelete }: { talk: PresentationSummary; onDelete: (talk: PresentationSummary) => void }) {
  const { title, slideCount, dictionarySize, updatedAt } = talk;
  const next = slideCount === 0 ? "No slides yet" : dictionarySize === 0 ? "Not rehearsed" : "Rehearsed";
  return (
    <li className="card talk">
      <div>
        <div className="flex items-start justify-between gap-3">
          <h3 className="min-w-0 truncate">{title}</h3>
          <span className="talk-state">{next}</span>
        </div>
        <p className="mt-1 text-muted">
          {slideCount === 1 ? "1 slide" : `${slideCount} slides`}, {dictionarySize === 1 ? "1 fix" : `${dictionarySize} fixes`} learned
        </p>
        <p className="text-muted">Edited {edited(updatedAt)}</p>
      </div>
      <div className="mt-auto"><TalkActions talk={talk} onDelete={onDelete} /></div>
    </li>
  );
}
