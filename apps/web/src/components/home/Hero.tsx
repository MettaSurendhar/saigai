import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { NewPresentation } from "../NewPresentation";
import { Icon } from "../ui/Icon";
import { AnimatedMark } from "./AnimatedMark";
import { JoinRoom } from "./JoinRoom";
import { STEP_COUNT, StepsCard } from "./StepsCard";

/** The promise, one round button into the demo talk, and how it works. */
export function Hero({ demoId }: { demoId?: string }) {
  const [playing, setPlaying] = useState(() => !matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setStep((s) => (s + 1) % STEP_COUNT), 4500);
    return () => clearInterval(timer);
  }, [playing]);

  return (
    <section aria-labelledby="hero-title" className="px-4 pt-12 text-center sm:pt-14">
      <p className="home-line"><span lang="ta">சைகை</span> is Tamil for sign. Present in ASL, be heard in English.</p>
      <h1 id="hero-title" className="home-title mt-4">Sign. <em>Speak.</em> Be heard.</h1>

      <Link to={demoId ? `/p/${demoId}/rehearse` : "/about"} className="orb mt-3">
        <span className="orb-ball"><AnimatedMark playing={playing} /></span>
        <span className="orb-label">{demoId ? "Tap to try the demo talk" : "Tap to see how to start"}</span>
      </Link>
      <p className="mt-0.5 text-[15px] text-muted">No sign-in. Seigai never stores your video.</p>

      <StepsCard step={step} playing={playing} onStep={(i) => { setStep(i); setPlaying(false); }} onPlaying={setPlaying} />

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
        <NewPresentation className="btn-primary" />
        <Link to="/about" className="btn"><Icon name="info" />Step-by-step guide</Link>
      </div>
      <JoinRoom />
    </section>
  );
}
