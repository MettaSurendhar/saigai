import { useEffect, useRef } from "react";
import { NewPresentation } from "../NewPresentation";

/** The two ways in. Rehearsing is a choice, not a step you must finish. */
export function WaysToStart() {
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    if (window.location.hash === "#start") section.current?.scrollIntoView();
  }, []);
  return (
    <section ref={section} id="start" aria-labelledby="start-title" className="ways">
      <h2 id="start-title" className="home-h2">Rehearse first, or go straight live</h2>
      <ul>
        <li>
          <h3>Rehearse</h3>
          <p>Practise slide by slide. Fix names before anyone hears them, then go live when you are ready.</p>
          <NewPresentation className="" then="rehearse" label="Rehearse a talk" icon="video" />
        </li>
        <li>
          <h3>Go live now</h3>
          <p>No slides or practice needed. Name your talk, share the room code and start signing.</p>
          <NewPresentation className="btn-primary" then="live" label="Go live now" icon="radio" />
        </li>
      </ul>
    </section>
  );
}
