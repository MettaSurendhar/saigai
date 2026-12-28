import { Link } from "react-router-dom";
import { NewPresentation } from "../NewPresentation";
import { LogoMark } from "../ui/LogoMark";
import { JoinRoom } from "./JoinRoom";

/** What Seigai does, told through the logo: signing goes in, a fixed line comes out as a voice. */
export function Hero({ demoId }: { demoId?: string }) {
  return (
    <section aria-labelledby="hero-title" className="hero px-4 pt-7 pb-9 text-center sm:px-6 sm:pt-8">
      <p className="text-lg text-white/90"><span lang="ta" className="font-display font-semibold">சைகை</span> is Tamil for “sign”</p>
      <h1 id="hero-title" className="mt-2 font-display text-[clamp(54px,8.6vw,124px)] leading-[0.95] font-extrabold tracking-tight text-balance text-white">
        Sign. Speak. <span className="whitespace-nowrap">Be heard.</span>
      </h1>
      <p className="mx-auto mt-3 max-w-[44em] text-lg text-balance text-white/90 sm:text-xl">Present in ASL. Your audience hears a natural voice, live, and you control every line.</p>

      <figure className="mx-auto mt-5 max-w-[1120px]">
        <div className="grid items-center gap-x-8 gap-y-4 md:grid-cols-[1fr_auto_1fr]">
          <div className="hero-in md:text-right">
            <p className="text-white/90">Your signing is read as</p>
            <p className="text-2xl leading-snug font-semibold lg:text-[28px]">we use <s className="decoration-2">cafka</s> for streams</p>
          </div>
          <div className="hero-ring mx-auto size-[184px] sm:size-[244px]">
            <div className="hero-ring size-[152px] sm:size-[202px]"><LogoMark size={148} className="text-white max-sm:size-[112px]" draw /></div>
          </div>
          <div className="hero-in md:text-left" style={{ animationDelay: "2.6s" }}>
            <p className="text-white/90">Your audience hears</p>
            <p className="text-2xl leading-snug font-bold lg:text-[28px]">We use <span className="underline decoration-dotted decoration-2 underline-offset-[6px]">Kafka</span> for streams.</p>
          </div>
        </div>
        <figcaption className="mt-3 text-[15px] text-white/90">An example. Seigai learns names from your slides and corrections.</figcaption>
      </figure>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <Link to={demoId ? `/p/${demoId}/rehearse` : "/about"} className="btn btn-hero max-sm:w-full">{demoId ? "Try the demo talk" : "See how it works"}</Link>
        <NewPresentation className="btn-hero-line max-sm:w-full" />
      </div>
      <JoinRoom />
    </section>
  );
}
