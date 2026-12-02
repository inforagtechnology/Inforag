import { Reveal } from "./Reveal.jsx";

export default function StandOut() {
  const hl = "underline decoration-accent underline-offset-4";
  return (
    <section className="border-t border-white/10 bg-ink py-24 text-white sm:py-32">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-5 sm:px-8 md:grid-cols-[1.1fr_1fr] md:items-end">
        <Reveal as="h2" className="text-[clamp(2.8rem,8vw,6.5rem)] font-medium leading-none tracking-tighter">Why We Stand Out.</Reveal>
        <Reveal as="p" delay={0.1} className="text-xl leading-relaxed text-white/75 sm:text-2xl">
          We have delivered across many sectors, from <span className={hl}>web design and development</span> to <span className={hl}>digital marketing</span>, bringing creativity and engineering discipline to every brief. One accountable team means faster decisions, consistent branding and results you can measure.
        </Reveal>
      </div>
    </section>
  );
}
