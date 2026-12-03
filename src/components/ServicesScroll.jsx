import { forwardRef, useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import { SERVICES } from "../data.js";
import { Reveal } from "./Reveal.jsx";
import ServiceVisual from "./ServiceVisual.jsx";

const EASE = [0.22, 1, 0.36, 1];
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

const SHORT_LABELS = ["Websites", "Mobile Apps", "Marketing", "UI/UX", "E-Commerce", "AI & IT"];

const cardVariants = {
  enter: (dir) => ({
    opacity: 0,
    x: dir * 80,
    rotateY: dir * 8,
  }),
  center: {
    opacity: 1,
    x: 0,
    rotateY: 0,
    transition: { duration: 0.5, ease: EASE },
  },
  exit: (dir) => ({
    opacity: 0,
    x: dir * -70,
    rotateY: dir * -8,
    transition: { duration: 0.34, ease: EASE },
  }),
};

const Detail = forwardRef(function Detail({ s, i, dir }, ref) {
  return (
    <motion.div
      ref={ref}
      custom={dir}
      variants={cardVariants}
      initial="enter"
      animate="center"
      exit="exit"
      className="grid w-full overflow-hidden rounded-3xl border border-neutral-200/90 bg-white shadow-[0_24px_60px_rgba(10,10,10,0.07)] transition-shadow duration-500 hover:shadow-[0_28px_70px_rgba(10,10,10,0.11)] will-change-transform md:h-[460px] md:grid-cols-[1.05fr_0.95fr_0.85fr] lg:h-[440px]"
    >
      <div className="flex flex-col justify-center border-neutral-200 p-8 md:border-r md:p-11">
        <motion.p
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35, delay: 0.05, ease: EASE }}
          className="inline-flex w-fit items-center gap-2 rounded-full border border-neutral-200 bg-mist px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-neutral-600"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          {s.group}
        </motion.p>
        <motion.h3
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08, ease: EASE }}
          className="mt-6 text-4xl font-medium tracking-tight sm:text-5xl"
        >
          {s.title}
        </motion.h3>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.13, ease: EASE }}
          className="mt-5 max-w-sm leading-relaxed text-neutral-600"
        >
          {s.text}
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.18, ease: EASE }}
        >
          <Link
            to="/services"
            state={{ group: s.group }}
            className="mt-8 inline-flex w-fit items-center gap-2 rounded-full border border-neutral-300 py-2 pl-4 pr-2 text-xs font-bold uppercase tracking-wider transition-all hover:border-ink hover:bg-ink hover:text-white active:scale-95"
          >
            Know more
            <span className="grid h-6 w-6 place-items-center rounded-full bg-accent text-ink">
              <ArrowUpRight size={13} />
            </span>
          </Link>
        </motion.div>
      </div>

      <div className="flex flex-col justify-center p-8 md:border-r md:border-neutral-200 md:p-11">
        <p className="text-xs font-bold uppercase tracking-widest text-neutral-400">
          What’s <span className="text-ink">included</span>
        </p>
        <ul className="mt-5 divide-y divide-neutral-200 text-sm">
          {s.items.map((it, itemIdx) => (
            <motion.li
              key={it}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.35, delay: 0.08 + itemIdx * 0.045, ease: EASE }}
              className="flex items-center gap-3 rounded-lg px-2 py-3.5 text-neutral-700 transition-all duration-300 ease-out hover:translate-x-1.5 hover:bg-mist/80 hover:text-ink"
            >
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
              <span>{it}</span>
            </motion.li>
          ))}
        </ul>
      </div>

      <div className="group relative hidden min-h-[380px] flex-col justify-between overflow-hidden bg-ink p-7 md:flex">
        <Swoosh />
        <motion.span
          animate={{ scale: [1, 1.08, 1], opacity: [0.22, 0.35, 0.22] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/30 blur-3xl will-change-transform"
          aria-hidden="true"
        />
        <motion.span
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.06, ease: EASE }}
          className="relative z-10 block text-right text-[5.5rem] font-light leading-none tracking-tighter text-accent"
        >
          {pad(i)}
        </motion.span>
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, delay: 0.12, ease: EASE }}
          className="relative z-10 flex flex-1 items-center justify-center py-2"
        >
          <ServiceVisual index={i} />
        </motion.div>
      </div>
    </motion.div>
  );
});

export default function ServicesScroll() {
  const ref = useRef(null);
  const [p, setP] = useState(0);
  const prevIdxRef = useRef(0);
  const dirRef = useRef(1);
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
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);

  const idx = Math.floor(p * n);
  if (idx !== prevIdxRef.current) {
    dirRef.current = idx > prevIdxRef.current ? 1 : -1;
    prevIdxRef.current = idx;
  }
  const dir = dirRef.current;
  const jump = (i) => {
    const el = ref.current;
    if (!el) return;
    const total = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: el.offsetTop + (i / n) * total + 6, behavior: "smooth" });
  };

  return (
    <section id="services" aria-label="Services" className="bg-mist">
      {/* Desktop: pinned, scroll-driven */}
      <div ref={ref} className="relative hidden md:block" style={{ height: `${n * 85}vh` }}>
        <div className="sticky top-16 flex h-[calc(100vh-4rem)] flex-col justify-center px-8">
          <div className="mx-auto w-full max-w-[1400px]">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex items-baseline gap-1.5 text-lg font-medium tracking-tight">
                  <span className="inline-block w-7 overflow-hidden align-bottom">
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={idx}
                        initial={{ y: "100%", opacity: 0 }}
                        animate={{ y: "0%", opacity: 1 }}
                        exit={{ y: "-100%", opacity: 0 }}
                        transition={{ duration: 0.25, ease: EASE }}
                        className="inline-block text-ink"
                      >
                        {pad(idx)}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                  <span className="text-neutral-400">/ {String(n).padStart(2, "0")}</span>
                </div>
                <span className="hidden h-4 w-px bg-neutral-300 lg:block" aria-hidden="true" />
                <span className="hidden text-xs font-bold uppercase tracking-[0.2em] text-neutral-400 lg:inline">
                  Scroll to explore
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Services progress">
                {SERVICES.map((s, i) => {
                  const active = i === idx;
                  return (
                    <button
                      key={s.title}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={s.title}
                      onClick={() => jump(i)}
                      className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors duration-300 ${
                        active ? "text-ink" : "text-neutral-500 hover:text-ink"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="active-service-pill"
                          transition={{ type: "spring", stiffness: 380, damping: 30 }}
                          className="absolute inset-0 rounded-full bg-accent shadow-[0_6px_18px_rgba(218,120,68,0.35)]"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">{SHORT_LABELS[i] || s.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mb-6 h-0.5 w-full overflow-hidden rounded-full bg-neutral-200">
              <div
                className="h-full origin-left bg-accent transition-transform duration-150 ease-out will-change-transform"
                style={{ transform: `scaleX(${Math.max(0.04, p)})` }}
              />
            </div>

            <div className="relative [perspective:1400px]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-4 -bottom-2.5 top-3 rounded-3xl border border-neutral-200/80 bg-white/70"
              />
              <AnimatePresence mode="popLayout" custom={dir}>
                <Detail key={idx} s={SERVICES[idx]} i={idx} dir={dir} />
              </AnimatePresence>
            </div>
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
              <div className="flex items-start justify-between">
                <p className="text-xs font-bold uppercase tracking-widest text-neutral-500">{s.group}</p>
                <span className="text-3xl font-light text-accentDark">{pad(i)}</span>
              </div>
              <h3 className="mt-4 text-3xl font-medium tracking-tight">{s.title}</h3>
              <p className="mt-3 text-neutral-600">{s.text}</p>
              <ul className="mt-5 divide-y divide-neutral-200 text-sm">
                {s.items.map((it) => (
                  <li key={it} className="flex items-center gap-2.5 py-2.5 text-neutral-700">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                    <span>{it}</span>
                  </li>
                ))}
              </ul>
              <Link to="/services" className="mt-6 inline-flex w-fit items-center gap-2 rounded-full border border-neutral-300 py-2 pl-4 pr-2 text-xs font-bold uppercase tracking-wider transition-colors hover:border-ink hover:bg-ink hover:text-white">
                Know more <span className="grid h-6 w-6 place-items-center rounded-full bg-accent text-ink"><ArrowUpRight size={13} /></span>
              </Link>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
