import type { ReactNode, RefObject } from "react";
import { previewAt, questionAt, shotAt, speakingAt, spokenAt, videoAt } from "../../lib/demo/script";
import { Icon, type IconName } from "../ui/Icon";
import { DemoCamera } from "./DemoCamera";
import { PhoneView } from "./PhoneView";

/** Says whose screen this is, so a change of view is never a surprise. */
function View({ icon, name, children }: { icon: IconName; name: string; children: ReactNode }) {
  return (
    <div className="demo-in mx-auto flex h-full min-h-0 w-full max-w-[1240px] flex-col gap-3 lg:gap-5">
      <h2 className="flex shrink-0 items-center gap-2.5 text-lg font-bold sm:text-2xl"><Icon name={icon} size={22} className="text-plum-9 dark:text-plum-11" />{name}</h2>
      {children}
    </div>
  );
}

/** English appearing while the presenter signs, then the line being said out loud. */
function LiveText({ t }: { t: number }) {
  const preview = previewAt(t);
  const speaking = speakingAt(t);
  const voiced = t >= 41_500;
  return (
    <div className="card grid min-h-0 content-start gap-2 overflow-hidden p-4 sm:gap-3 sm:p-6">
      <p className="flex items-center gap-2 font-bold text-plum-11"><Icon name={voiced ? "vol" : "type"} />{voiced ? "Speaking to the room" : "Signing to English"}{voiced && <span className="waves"><i /><i /><i /></span>}</p>
      {preview && <p className="demo-line text-[22px] leading-snug text-muted italic lg:text-[28px]">{preview}</p>}
      {!preview && !voiced && <p className="demo-line text-[22px] leading-snug text-muted lg:text-[28px]">…</p>}
      {spokenAt(t).map((c) => (
        <p key={c.id} className={`demo-line text-[22px] leading-snug lg:text-[28px] ${c.id === speaking ? "font-bold text-heading" : "text-muted"}`}>{c.text}</p>
      ))}
    </div>
  );
}

/** One screen at a time: the presenter signs, the audience follows, someone asks, the presenter reads. */
export function LiveScene({ t, video }: { t: number; video: RefObject<HTMLVideoElement | null> }) {
  const shot = shotAt(t);
  if (shot === "presenting") {
    return (
      <View key={shot} icon="sign" name="On stage: the presenter">
        <div className="demo-two demo-present grid min-h-0 flex-1 gap-3 max-lg:grid-rows-[auto_minmax(0,1fr)] lg:grid-cols-[1.45fr_1fr] lg:content-center lg:gap-6">
          <div><DemoCamera video={video} on={videoAt(t) !== undefined} status="Signing in ASL" signing /></div>
          <LiveText t={t} />
        </div>
      </View>
    );
  }
  if (shot === "reading") {
    return (
      <View key={shot} icon="sign" name="On stage: the presenter">
        <div className="demo-in card m-auto grid w-full max-w-[820px] gap-3 border-l-[6px] border-l-plum-9 p-5 sm:p-[clamp(16px,4vh,36px)]">
          <p className="flex items-center gap-2 font-bold text-plum-11"><Icon name="hand" />Question from Priya</p>
          <p className="demo-question text-[26px] leading-snug font-bold text-heading sm:text-[38px]">{questionAt(t)?.text}</p>
        </div>
      </View>
    );
  }
  const asking = shot === "asking";
  return (
    <View key={shot} icon="users" name={asking ? "In the audience: Priya asks" : "In the audience: everyone follows"}>
      <div className="demo-crowd">
        <PhoneView t={t} />
        <PhoneView t={t} asker={asking} />
        <PhoneView t={t} />
      </div>
    </View>
  );
}
