import type { RefObject } from "react";
import { TAKE, TAKE_LINE, pressed, takeAt, videoAt } from "../../lib/demo/script";
import { FixedText } from "../FixedText";
import { Icon } from "../ui/Icon";
import { DemoCamera } from "./DemoCamera";

const STATUS = { ready: "Camera ready", signing: "Signing", translating: "Translating…", done: "Camera ready" };

export function RehearseScene({ t, video }: { t: number; video: RefObject<HTMLVideoElement | null> }) {
  const { phase, heard } = takeAt(t);
  const recording = phase === "signing";
  const press = pressed(t, TAKE.start) || pressed(t, TAKE.stop);
  return (
    <div className="demo-two mx-auto grid w-full max-w-[1180px] content-start items-start gap-4 lg:grid-cols-[1.35fr_1fr] lg:content-center lg:gap-6">
      <div className={phase === "done" ? "max-lg:hidden" : ""}>
        <DemoCamera tall video={video} on={videoAt(t) !== undefined} status={STATUS[phase]} signing={recording} />
      </div>
      <div className="grid gap-4">
        <div className={`flex items-center gap-3 ${phase === "done" ? "demo-take" : ""}`}>
          <img src="/demo/slide-3.webp" alt="" className="w-28 rounded-lg border border-line sm:w-36" />
          {phase !== "done" && (
            <span className={`btn btn-primary h-[50px] rounded-full ${press ? "demo-press" : ""}`}>
              <span className={`size-3.5 ${recording ? "rounded-[3px] bg-white" : "rounded-full bg-[#ef4444]"}`} />{recording ? "Stop take" : "Start take"}
            </span>
          )}
          {phase === "done" && <span className="font-bold">Take 1, slide 3</span>}
        </div>
        {phase !== "done" ? (
          <p className="min-h-[5.6em] text-lg leading-snug text-muted italic">{heard}</p>
        ) : (
          <div className={`demo-result card demo-in grid gap-3 p-4 ${t >= TAKE.correct ? "correcting" : ""}`}>
            <div><p className="eyebrow">IRIS heard</p><p className="leading-snug text-muted">{TAKE_LINE.raw}</p></div>
            <div><p className="eyebrow">Live will say</p><p className="text-[19px] leading-snug text-heading"><FixedText text={TAKE_LINE.text} changes={TAKE_LINE.changes} /></p></div>
            {t >= TAKE.correct && (
              <div className="demo-in">
                <p className="eyebrow">You meant</p>
                <p className="rounded-[10px] border-2 border-plum-9 bg-surface p-2.5 leading-snug">{TAKE_LINE.text}<span className="demo-caret" /></p>
                <span className="btn btn-primary mt-3"><Icon name="check" />Save correction</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
