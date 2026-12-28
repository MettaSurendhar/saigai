import type { ReactNode } from "react";
import { Icon } from "../ui/Icon";

const STEPS: { name: string; label: string; text: ReactNode }[] = [
  { name: "Prepare", label: "You add your slides", text: <>Seigai learns names and terms, like <u>Kafka</u>.</> },
  { name: "Rehearse", label: "You sign a line and correct it once", text: <>we use <s>cafka</s> <u>Kafka</u> for streams</> },
  { name: "Go live", label: "Your audience hears", text: <>“We use <u>Kafka</u> for streams.”</> },
];
export const STEP_COUNT = STEPS.length;

type Props = { step: number; playing: boolean; onStep: (step: number) => void; onPlaying: (playing: boolean) => void };

/** How it works, as three steps with one example line running through them. */
export function StepsCard({ step, playing, onStep, onPlaying }: Props) {
  return (
    <section aria-label="How it works" className="card steps-card">
      <div className="flex items-center gap-1">
        {STEPS.map(({ name }, i) => (
          <button key={name} type="button" className="step" aria-pressed={step === i} onClick={() => onStep(i)}><b>{i + 1}</b>{name}</button>
        ))}
        <button type="button" className="btn btn-ghost btn-icon ml-auto" aria-label={playing ? "Pause animation" : "Play animation"} title={playing ? "Pause animation" : "Play animation"} onClick={() => onPlaying(!playing)}>
          <Icon name={playing ? "pause" : "play"} size={16} />
        </button>
      </div>
      <div className="step-body"><p>{STEPS[step]?.label}</p><p>{STEPS[step]?.text}</p></div>
    </section>
  );
}
