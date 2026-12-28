import type { ReactNode } from "react";
import { Icon } from "../ui/Icon";

const STEPS: { name: string; text: string; picture: ReactNode }[] = [
  { name: "Prepare", text: "Add your slides. Saigai picks up the names and terms on them.", picture: <span className="mini-slide"><span className="spelled">{["k", "a", "f", "k", "a"].map((letter, i) => <i key={i} style={{ maskImage: `url(/signs/${letter}.svg)` }} />)}</span><span>Real-time data with Apache <mark>Kafka</mark></span></span> },
  { name: "Rehearse", text: "Optional. Sign a line, correct it once, and Saigai remembers.", picture: <span className="mini-fix"><s>cafka</s><Icon name="chev-r" /><mark>Kafka</mark></span> },
  { name: "Go live", text: "Sign to the room. They hear a voice, and you can hold it any time.", picture: <span className="mini-voice"><Icon name="vol" size={22} />We use Kafka for streams.</span> },
];

/** Three steps with one name, Kafka, carried from slide (and its ASL fingerspelling) to voice. */
export function HowItWorks() {
  return (
    <section aria-labelledby="how-title" className="how">
      <h2 id="how-title" className="home-h2">From your hands to their ears</h2>
      <ol>
        {STEPS.map(({ name, text, picture }) => (
          <li key={name}>
            <div className="mini" aria-hidden="true">{picture}</div>
            <h3>{name}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
