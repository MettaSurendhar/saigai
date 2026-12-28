import { useCallback, useEffect, useRef, useState } from "react";
import { DEMO_MS } from "./script";

const FRAME_MS = 80;
const MAX_WAIT_MS = 5_000;

/** Runs the demo time. It waits a little when the video is still loading, so signing and words stay together. */
export function useDemoClock(isLoading: () => boolean) {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(true);
  const now = useRef(0);

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let waited = 0;
    const id = setInterval(() => {
      const time = performance.now();
      const step = Math.min(time - last, 250); // a hidden tab does not jump ahead
      last = time;
      if (isLoading() && waited < MAX_WAIT_MS) {
        waited += step;
        return;
      }
      if (!isLoading()) waited = 0;
      now.current = Math.min(DEMO_MS, now.current + step);
      setT(now.current);
      if (now.current >= DEMO_MS) setPlaying(false);
    }, FRAME_MS);
    return () => clearInterval(id);
  }, [playing, isLoading]);

  const seek = useCallback((to: number) => {
    now.current = to;
    setT(to);
    setPlaying(true);
  }, []);
  return { t, playing, setPlaying, seek, ended: t >= DEMO_MS };
}
