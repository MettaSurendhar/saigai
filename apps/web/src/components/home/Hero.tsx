import { Link } from "react-router-dom";
import { NewPresentation } from "../NewPresentation";
import { Icon } from "../ui/Icon";
import { AnimatedMark } from "./AnimatedMark";
import { JoinRoom } from "./JoinRoom";

/** "You sign. (fist) They hear." The logo stands between signing and hearing, and ripples outwards like a voice. */
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="hero">
      <div className="hero-row">
        <h1 id="hero-title" className="contents">
          <span className="hero-word sm:text-right">You sign. </span>
          <span className="hero-word sm:order-3 sm:text-left">They hear.</span>
        </h1>
        <div className="hero-mark sm:order-2">
          <AnimatedMark className="hero-fist" />
        </div>
      </div>
      <p className="hero-lead">Present in ASL. Seigai speaks your words to the room, live, and you stay in control of every line.</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link to="/demo" className="btn btn-primary"><Icon name="play" />Watch the demo</Link>
        <NewPresentation className="" />
      </div>
      <JoinRoom />
    </section>
  );
}
