import { useEffect, type RefObject } from "react";

/** Keeps a media element at the demo's time. `at` is in seconds; undefined means it should be silent and still. */
export function useMediaSync(ref: RefObject<HTMLMediaElement | null>, at: number | undefined, playing: boolean, onBlocked?: () => void) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (at === undefined || !playing) {
      if (!el.paused) el.pause();
      if (at === undefined) return;
    }
    if (!el.seeking && Math.abs(el.currentTime - at) > 0.6) el.currentTime = at;
    if (playing && el.paused) {
      el.play().catch((e: unknown) => {
        if (e instanceof DOMException && e.name === "NotAllowedError") onBlocked?.();
      });
    }
  }, [ref, at, playing, onBlocked]);
}
