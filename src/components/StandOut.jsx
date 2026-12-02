import { Reveal } from "./Reveal.jsx";
import SmartImage from "./SmartImage.jsx";

const PILLARS = [
  {
    tag: "01 · Engineering",
    title: "Clean, scalable architecture",
    image: "https://images.unsplash.com/photo-1555066931-bf19f8fd1085?auto=format&fit=crop&w=1200&q=85",
  },
  {
    tag: "02 · Collaboration",
    title: "One accountable team",
    image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=85",
  },
  {
    tag: "03 · Growth",
    title: "Data-backed performance",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=85",
  },
];

export default function StandOut() {
  const hl = "underline decoration-accent underline-offset-4";
  return (
    <section className="border-t border-white/10 bg-ink py-24 text-white sm:py-32">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <div className="grid gap-10 md:grid-cols-[1.1fr_1fr] md:items-end">
          <Reveal as="h2" className="text-[clamp(2.8rem,8vw,6.5rem)] font-medium leading-none tracking-tighter">
            Why We Stand Out.
          </Reveal>
          <Reveal as="p" delay={0.1} className="text-xl leading-relaxed text-white/75 sm:text-2xl">
            We have delivered across many sectors, from <span className={hl}>web design and development</span> to <span className={hl}>digital marketing</span>, bringing creativity and engineering discipline to every brief. One accountable team means faster decisions, consistent branding and results you can measure.
          </Reveal>
        </div>

        <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PILLARS.map((p, i) => (
            <Reveal
              key={p.tag}
              delay={i * 0.08}
              className="group overflow-hidden rounded-2xl border border-white/10 bg-neutral-900/70 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-accent/40"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <SmartImage
                  src={p.image}
                  alt={p.title}
                  className="h-full w-full"
                  imgClassName="group-hover:scale-[1.06]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent"
                />
              </div>
              <div className="p-5 sm:p-6">
                <p className="text-[11px] font-bold uppercase tracking-widest text-accent">{p.tag}</p>
                <p className="mt-1.5 text-lg font-medium tracking-tight text-white">{p.title}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
