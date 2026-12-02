import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import { SERVICES } from "../data.js";
import { Reveal } from "./Reveal.jsx";
import ServiceVisual from "./ServiceVisual.jsx";

const pad = (n) => String(n + 1).padStart(2, "0");

function Swoosh() {
  return (
    <svg viewBox="0 0 400 520" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path d="M-40 420 C80 300 160 360 260 220 S400 120 460 40 V540 H-40Z" fill="#DA7844" fillOpacity=".35" />
      <path d="M-40 500 C120 380 200 440 300 300 S420 220 460 160 V540 H-40Z" fill="#DA7844" fillOpacity=".18" />
      <path d="M-40 420 C80 300 160 360 260 220 S400 120 460 40" fill="none" stroke="#DA7844" strokeOpacity=".9" />
    </svg>
  );
}

function Detail({ s, i }) {
  return (
    <motion.div
      key={i}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="grid overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-[0_20px_50px_rgba(10,10,10,0.05)] md:grid-cols-[1fr_1fr_.8fr]"
    >
      <div className="flex flex-col justify-center border-neutral-200 p-8 md:border-r md:p-10">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-neutral-500"><span className="h-1.5 w-1.5 bg-accent" />{s.group}</p>
        <h3 className="mt-8 text-4xl font-medium tracking-tight sm:text-5xl">{s.title}</h3>
        <p className="mt-5 max-w-sm text-neutral-600">{s.text}</p>
        <Link to="/services" className="mt-8 inline-flex w-fit items-center gap-2 rounded-full border border-neutral-300 py-2 pl-4 pr-2 text-xs font-bold uppercase tracking-wider transition-colors hover:border-ink hover:bg-ink hover:text-white">Know more <span className="grid h-6 w-6 place-items-center rounded-full bg-accent text-ink"><ArrowUpRight size={13} /></span></Link>
      </div>
      <div className="p-8 md:border-r md:border-neutral-200 md:p-10">
        <p className="font-medium">What’s <span className="font-bold">included</span></p>
        <ul className="mt-5 divide-y divide-neutral-200 text-sm">
          {s.items.map((it) => <li key={it} className="py-3 text-neutral-700">{it}</li>)}
        </ul>
      </div>
      <div className="group relative hidden min-h-[340px] flex-col justify-between overflow-hidden bg-ink p-6 md:flex">
        <Swoosh />
        <span className="relative z-10 block text-right text-[6rem] font-light leading-none tracking-tighter text-accent">
          {pad(i)}
        </span>
        <div className="relative z-10 flex flex-1 items-center justify-center py-2">
          <ServiceVisual index={i} />
        </div>
      </div>
    </motion.div>
  );
}

export default function ServicesScroll() {
  const ref = useRef(null);
  const [p, setP] = useState(0);
  const n = SERVICES.length;

  useEffect(() => {
    const on = () => {
      const el = ref.current;
      if (!el) return;
      const total = el.offsetHeight - window.innerHeight;
      const next = Math.min(0.9999, Math.max(0, -el.getBoundingClientRect().top / total));
      setP((prev) => (Math.abs(prev - next) < 0.002 ? prev : next));
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, []);

  const idx = Math.floor(p * n);
  const jump = (i) => {
    const el = ref.current;
    const total = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: el.offsetTop + (i / n) * total + 4, behavior: "smooth" });
  };

  return (
    <section id="services" aria-label="Services" className="bg-mist">
      {/* Desktop: pinned, scroll-driven */}
      <div ref={ref} className="relative hidden md:block" style={{ height: `${n * 85}vh` }}>
        <div className="sticky top-16 flex h-[calc(100vh-4rem)] flex-col justify-center px-8">
          <div className="mx-auto w-full max-w-[1400px]">
            <div className="mb-5 flex items-center gap-4 text-sm">
              <span className="font-medium">{pad(idx)} <span className="text-neutral-400">/ {String(n).padStart(2, "0")}</span></span>
              <span className="text-neutral-500">{SERVICES[idx].title}</span>
              <div className="flex flex-1 gap-1.5" role="tablist" aria-label="Services progress">
                {SERVICES.map((s, i) => (
                  <button
                    key={s.title}
                    type="button"
                    role="tab"
                    aria-selected={i === idx}
                    aria-label={s.title}
                    onClick={() => jump(i)}
                    className="group flex flex-1 items-center py-2.5"
                  >
                    <span className={`block h-1 w-full rounded-full transition-colors ${i <= idx ? "bg-accent" : "bg-neutral-300 group-hover:bg-accent/50"}`} />
                  </button>
                ))}
              </div>
              <span className="text-xs uppercase tracking-widest text-neutral-400">Scroll</span>
            </div>
            <AnimatePresence mode="wait">
              <Detail key={idx} s={SERVICES[idx]} i={idx} />
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Mobile: stacked cards */}
      <div className="space-y-5 px-5 py-16 md:hidden">
        <Reveal as="h2" className="text-4xl font-medium tracking-tight">Services</Reveal>
        {SERVICES.map((s, i) => (
          <Reveal key={s.title} delay={i * 0.05} className="group overflow-hidden rounded-2xl border border-neutral-200 bg-white">
            <div className="relative flex items-center justify-center bg-ink px-6 py-8">
              <ServiceVisual index={i} />
            </div>
            <div className="p-6">
              <div className="flex items-start justify-between"><p className="text-xs font-bold uppercase tracking-widest text-neutral-500">{s.group}</p><span className="text-3xl font-light text-accentDark">{pad(i)}</span></div>
              <h3 className="mt-4 text-3xl font-medium tracking-tight">{s.title}</h3>
              <p className="mt-3 text-neutral-600">{s.text}</p>
              <ul className="mt-5 divide-y divide-neutral-200 text-sm">{s.items.map((it) => <li key={it} className="py-2.5 text-neutral-700">{it}</li>)}</ul>
              <Link to="/services" className="mt-6 inline-flex w-fit items-center gap-2 rounded-full border border-neutral-300 py-2 pl-4 pr-2 text-xs font-bold uppercase tracking-wider transition-colors hover:border-ink hover:bg-ink hover:text-white">Know more <span className="grid h-6 w-6 place-items-center rounded-full bg-accent text-ink"><ArrowUpRight size={13} /></span></Link>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
