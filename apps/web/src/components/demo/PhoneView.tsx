import { ASK, STEPS, TITLE, captionsAt, isHeld, pressed, questionAt, shareAt, speakingAt } from "../../lib/demo/script";
import { CaptionList } from "../audience/CaptionList";
import { Icon } from "../ui/Icon";
import { LogoMark } from "../ui/LogoMark";

const START = STEPS[3].at;

/** What a person in the audience sees on their phone. */
export function PhoneView({ t, className = "" }: { t: number; className?: string }) {
  const { code, joined } = shareAt(t);
  const question = questionAt(t);
  const listening = question && !question.final;
  return (
    <div className={`demo-phone ${listening ? "asking" : ""} flex flex-col ${className}`}>
      {!joined ? (
        <div className="grid flex-1 content-center justify-items-center gap-4 p-6">
          <LogoMark size={56} className="join-mark text-plum-9 dark:text-plum-11" />
          <p className="text-xl font-bold text-heading">Join the talk</p>
          <p className="flex gap-2">{[0, 1, 2, 3].map((i) => <span key={i} className="grid h-14 w-11 place-items-center rounded-[10px] border-2 border-plum-6 bg-surface text-2xl font-bold text-heading">{code[i]}</span>)}</p>
          <span className={`btn btn-primary ${code.length === 4 ? "demo-press" : ""}`}><Icon name="vol" />Join and turn on sound</span>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-2 border-b border-line bg-plum-2 px-4 py-2.5">
            <b className="min-w-0 flex-1 truncate text-[15px] text-heading">{TITLE}</b>
            {t < START ? <span className="badge">Starting soon</span> : isHeld(t) ? <span className="badge badge-hold">Paused</span> : <span className="badge badge-live"><span className="pulse" />Live</span>}
          </div>
          <CaptionList captions={captionsAt(t)} playingLineId={speakingAt(t)} textSize={21} />
          {t >= START && <div className="grid gap-2 border-t border-line p-3">
            {listening && <p className="min-h-[3.9em] text-[17px] leading-tight font-semibold text-heading">{question.text || "…"}</p>}
            {question?.final && <p className="flex items-center gap-2 font-semibold text-plum-11"><Icon name="check" />Question sent</p>}
            {!question?.final && (
              <span className={`btn btn-primary w-full ${pressed(t, ASK.raise) || pressed(t, ASK.sent) ? "demo-press" : ""}`}>
                <Icon name={listening ? "mic" : "hand"} />{listening ? "Listening…" : "Raise hand to ask"}
              </span>
            )}
          </div>}
        </>
      )}
    </div>
  );
}
