import { CREDENTIALS } from "../data.js";
import { Reveal } from "./Reveal.jsx";

export default function Credentials() {
  return (
    <section className="bg-paper py-24 sm:py-32">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <Reveal as="h2" className="text-center text-[clamp(2rem,4.5vw,3.5rem)] font-medium tracking-tight">Our Credentials.</Reveal>
        <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-200 sm:grid-cols-2 lg:grid-cols-4">
          {CREDENTIALS.map((c, i) => (
            <Reveal key={c.title} delay={i * 0.08} className={`flex min-h-[280px] flex-col justify-between p-8 ${c.accent ? "bg-accent text-ink" : "bg-white"}`}>
              <p className="text-5xl font-light tracking-tighter">{c.title}</p>
              <p className={`text-sm leading-relaxed ${c.accent ? "text-ink/80" : "text-neutral-600"}`}>{c.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
