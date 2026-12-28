import type { PresentationSummary } from "@signstage/shared";
import { TalkActions } from "./talks/TalkActions";
import { Icon } from "./ui/Icon";

const edited = (iso: string) => {
  const d = new Date(iso);
  const today = new Date().toDateString() === d.toDateString();
  return today ? `today, ${d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}` : d.toLocaleDateString([], { month: "short", day: "numeric" });
};

function Ready({ done, children }: { done: boolean; children: string }) {
  return <li className={`flex items-center gap-1.5 ${done ? "text-ink" : "text-muted"}`}><Icon name={done ? "check" : "plus"} size={16} className={done ? "text-plum-9" : ""} />{children}</li>;
}

/** One talk on the home page: what is ready, and the next steps. */
export function PresentationCard({ talk, onDelete }: { talk: PresentationSummary; onDelete: (talk: PresentationSummary) => void }) {
  const { title, slideCount, dictionarySize, updatedAt } = talk;
  return (
    <li className="card flex flex-wrap items-center justify-between gap-x-6 gap-y-4 rounded-[22px] p-5 sm:p-6">
      <div className="min-w-0 max-sm:w-full sm:flex-1">
        <h3 className="truncate text-2xl font-bold">{title}</h3>
        <ul className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-base">
          <Ready done={slideCount > 0}>{slideCount ? `${slideCount} ${slideCount === 1 ? "slide" : "slides"}` : "Add slides"}</Ready>
          <Ready done={dictionarySize > 0}>{dictionarySize ? `${dictionarySize} ${dictionarySize === 1 ? "fix" : "fixes"} learned` : "Rehearse once"}</Ready>
          <li className="text-muted">Edited {edited(updatedAt)}</li>
        </ul>
      </div>
      <div className="max-sm:w-full"><TalkActions talk={talk} onDelete={onDelete} /></div>
    </li>
  );
}
