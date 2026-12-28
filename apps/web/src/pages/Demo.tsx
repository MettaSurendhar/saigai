import { useCallback, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { DemoBar } from "../components/demo/DemoBar";
import { LiveScene } from "../components/demo/LiveScene";
import { PrepareScene } from "../components/demo/PrepareScene";
import { RehearseScene } from "../components/demo/RehearseScene";
import { ShareScene } from "../components/demo/ShareScene";
import { Logo } from "../components/ui/AppBar";
import { Icon } from "../components/ui/Icon";
import { STEPS, stepAt, videoAt, voiceAt } from "../lib/demo/script";
import { useDemoClock } from "../lib/demo/useDemoClock";
import { useMediaSync } from "../lib/demo/useMediaSync";
import { useTitle } from "../lib/useTitle";
import "../styles/demo.css";

/** Watch the demo: the whole app from slides to questions, playing by itself. No server, no Sign-Speak minutes. */
export function Demo() {
  useTitle("Watch the demo");
  const video = useRef<HTMLVideoElement>(null);
  const voice = useRef<HTMLAudioElement>(null);
  const [sound, setSound] = useState(true);
  const mute = useCallback(() => setSound(false), []);
  const isLoading = useCallback(() => !!video.current && video.current.readyState < 2, []);
  const { t, playing, setPlaying, seek, ended } = useDemoClock(isLoading);
  useMediaSync(video, videoAt(t), playing);
  useMediaSync(voice, sound ? voiceAt(t) : undefined, playing, mute);
  const step = STEPS[stepAt(t)]?.name;

  function toggleSound() {
    const el = voice.current;
    if (!sound && el) {
      // Phones only allow sound that starts from a tap: this unlocks it, and useMediaSync stops it again unless a line is due.
      el.currentTime = 1.2;
      void el.play().catch(() => undefined);
    }
    setSound(!sound);
  }

  return (
    <div className={`flex h-dvh flex-col bg-bg ${playing ? "" : "demo-paused"}`}>
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-line bg-surface px-3 sm:h-16 sm:px-6">
        <Logo />
        <h1 className="sr-only">Watch the demo</h1>
        <button type="button" className="btn btn-ghost ml-auto" aria-pressed={sound} onClick={toggleSound}><Icon name={sound ? "vol" : "mute"} />{sound ? "Sound on" : "Sound off"}</button>
        <Link to="/" className="btn btn-ghost btn-icon" aria-label="Close the demo"><Icon name="x" /></Link>
      </header>
      <main id="main" className="relative min-h-0 flex-1">
        <div inert className="demo-stage">
          {step === "Prepare" && <PrepareScene t={t} />}
          {step === "Rehearse" && <RehearseScene t={t} video={video} />}
          {step === "Share" && <ShareScene t={t} />}
          {(step === "Present" || step === "Answer") && <LiveScene t={t} video={video} />}
        </div>
        {ended && (
          <div className="absolute inset-0 grid place-items-center bg-bg/85 p-4 backdrop-blur-sm">
            <section aria-labelledby="demo-end" className="demo-end card grid w-full max-w-md justify-items-center gap-4 p-7 text-center">
              <h2 id="demo-end" className="text-2xl font-bold">Signed, spoken and answered</h2>
              <p className="text-muted">Your turn. Rehearse a talk first, or go live straight away.</p>
              <Link to="/#start" className="btn btn-primary w-full">Start your own</Link>
              <button type="button" className="btn w-full" onClick={() => seek(0)}>Watch again</button>
            </section>
          </div>
        )}
      </main>
      {step === "Prepare" && <video src="/demo/signing.mp4" preload="auto" muted hidden />}
      <audio ref={voice} src="/demo/voice.mp3" preload="auto" />
      <DemoBar t={t} playing={playing} onPlaying={setPlaying} onSeek={seek} />
    </div>
  );
}
