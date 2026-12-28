import { Link } from "react-router-dom";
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
      <ul className="hero-points">
        <li><Icon name="sign" />Present in ASL</li>
        <li><Icon name="vol" />Spoken live to the room</li>
        <li><Icon name="check" />You control every line</li>
      </ul>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link to="/demo" className="btn btn-primary"><Icon name="play" />Watch the demo</Link>
        <a href="#start" className="btn">Start a talk</a>
      </div>
      <JoinRoom />
    </section>
  );
}
