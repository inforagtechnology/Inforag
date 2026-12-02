import { CLIENTS } from "../data.js";
import RevealText from "./RevealText.jsx";
import { Reveal } from "./Reveal.jsx";

export default function Partners() {
  return (
    <section className="bg-ink pb-24 text-white sm:pb-32">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <RevealText dark className="mx-auto max-w-4xl text-center text-[clamp(1.7rem,3.8vw,3rem)] font-medium leading-[1.15] tracking-tight" text="For over a decade, we have joined forces with growing companies to shape a better future. Will yours be next?" />
        <Reveal as="ul" className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 md:grid-cols-4">
          {CLIENTS.map((c) => <li key={c} className="grid h-28 place-items-center bg-ink text-xl font-bold tracking-tight text-white/45 transition-colors hover:text-accent">{c}</li>)}
        </Reveal>
      </div>
    </section>
  );
}
