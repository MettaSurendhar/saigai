const STEPS = [
  ["Prepare", "Add your slides, so Seigai knows the names and terms you use."],
  ["Rehearse", "Sign a line and correct it once. Seigai remembers the fix."],
  ["Go live", "Share the room code and present. You can hold the voice at any time."],
] as const;

export function HowItWorks() {
  return (
    <section aria-labelledby="how-title" className="mt-14">
      <h2 id="how-title" className="font-display text-4xl font-bold">How it works</h2>
      <ol className="mt-4 grid gap-6 md:grid-cols-3 md:gap-10">
        {STEPS.map(([name, text], i) => (
          <li key={name} className="flex gap-4">
            <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-plum-4 font-display text-xl font-bold text-plum-11">{i + 1}</span>
            <div><h3 className="font-display text-2xl font-bold">{name}</h3><p className="text-muted">{text}</p></div>
          </li>
        ))}
      </ol>
    </section>
  );
}
