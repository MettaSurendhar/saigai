import type { RefObject } from "react";
import { CUES, HOLD, isHeld, linesAt, pressed, previewAt, questionAt, showsPhone, videoAt } from "../../lib/demo/script";
import { TranscriptRail } from "../live/TranscriptRail";
import { Icon } from "../ui/Icon";
import { DemoCamera } from "./DemoCamera";
import { PhoneView } from "./PhoneView";

const nothing = () => undefined;

/** The live console and one audience phone. Small screens show whichever of the two matters now. */
export function LiveScene({ t, video }: { t: number; video: RefObject<HTMLVideoElement | null> }) {
  const hold = isHeld(t);
  const signing = t >= 34_600 && t < 57_500;
  const question = questionAt(t);
  const phone = showsPhone(t);
  const first = CUES[0]!;
  return (
    <div className="demo-two mx-auto grid min-h-0 w-full max-w-[1480px] gap-3 max-lg:grid-rows-[auto_minmax(0,1fr)] lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)_290px] lg:items-center lg:gap-5">
      <div className="mx-auto grid w-full gap-2.5 max-lg:max-w-[min(100%,58dvh)]">
        <DemoCamera video={video} on={videoAt(t) !== undefined} status={signing ? "Signing" : "Ready"} signing={signing}>
          {hold && (
            <span className="absolute inset-0 grid place-items-center rounded-[20px] bg-[rgba(90,55,10,.22)] shadow-[inset_0_0_0_4px_var(--hold-line)]">
              <span className="flex items-center gap-2 rounded-[14px] px-4 py-2.5 font-extrabold text-[#1f1300]" style={{ background: "var(--hold-line)" }}><Icon name="pause" />Voice on hold</span>
            </span>
          )}
        <span className={`btn absolute right-3 bottom-3 max-sm:h-10 max-sm:px-3 font-extrabold ${hold ? "border-hold-line text-[#1f1300]" : "border-plum-5 bg-plum-3 text-heading"} ${pressed(t, HOLD.from) || pressed(t, HOLD.to) ? "demo-press" : ""}`} style={hold ? { background: "var(--hold-line)" } : undefined}>
          <Icon name={hold ? "play" : "pause"} />{hold ? "Resume voice" : "Hold voice"}
        </span>
        </DemoCamera>
      </div>
      <div className={`demo-rail min-h-0 lg:h-[min(560px,100%)] ${phone ? "max-lg:hidden" : ""}`}>
        <TranscriptRail lines={linesAt(t)} preview={previewAt(t)} sendDelayMs={first.speak - first.ready} questions={question ? [question] : []} handQueue={0} onDrop={nothing} onAnswered={nothing} onHide={nothing} />
      </div>
      <PhoneView t={t} className={`min-h-0 lg:h-[min(560px,100%)] ${phone ? "" : "max-lg:hidden"}`} />
    </div>
  );
}
