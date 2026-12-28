import type { ReactNode, RefObject } from "react";
import { Icon } from "../ui/Icon";

type Props = { video: RefObject<HTMLVideoElement | null>; on: boolean; status: string; tall?: boolean; signing: boolean; children?: ReactNode };

/** The camera screen of the app, with the ASL recording in place of a camera. */
export function DemoCamera({ video, on, status, tall, signing, children }: Props) {
  return (
    <div className={`cam-bg relative w-full shrink-0 overflow-hidden rounded-[20px] ${tall ? "demo-tall aspect-[4/3] sm:aspect-video" : "aspect-video"}`}>
      <video ref={video} src="/demo/signing.mp4" poster="/demo/signing.webp" muted playsInline preload="auto" disableRemotePlayback
        className={`h-full w-full object-cover transition-opacity duration-300 ${on ? "" : "opacity-0"}`} />
      <span className={`demo-status absolute bottom-3 left-3 max-sm:text-[13px] sm:top-3 sm:bottom-auto inline-flex h-8 items-center gap-2 rounded-full px-3 text-sm font-bold ${signing ? "bg-[#efe3fb] text-[#4a2470]" : "glass"}`}>
        <Icon name={signing ? "sign" : "video"} size={16} />{status}
        {signing && <span className="waves"><i /><i /><i /></span>}
      </span>
      {children}
    </div>
  );
}
