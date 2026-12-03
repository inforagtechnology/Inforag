import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, ShieldCheck } from "lucide-react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { Link } from "react-router-dom";

const EASE = [0.22, 1, 0.36, 1];

const SLIDES = [
  {
    lead: "We Build",
    top: "Digital Products",
    bottom: "Grow Businesses",
    tag: "Product Engineering",
    caption: "Custom web & SaaS platforms built for speed and scale.",
    image: "https://images.pexels.com/photos/37880001/pexels-photo-37880001.jpeg?auto=compress&cs=tinysrgb&w=1400",
  },
  {
    lead: "We Scale",
    top: "Web Platforms",
    bottom: "Convert Faster",
    tag: "Growth & Analytics",
    caption: "SEO, paid media, and conversion funnels you can measure.",
    image: "https://images.pexels.com/photos/3183153/pexels-photo-3183153.jpeg?auto=compress&cs=tinysrgb&w=1400",
  },
  {
    lead: "We Design",
    top: "Mobile Apps",
    bottom: "Users Love",
    tag: "UI/UX & Mobile",
    caption: "Research-led iOS, Android, and brand experiences.",
    image: "https://images.pexels.com/photos/326512/pexels-photo-326512.jpeg?auto=compress&cs=tinysrgb&w=1400",
  },
  {
    lead: "We Ship",
    top: "AI Solutions",
    bottom: "Drive Revenue",
    tag: "AI & Automation",
    caption: "Practical automation workflows that save hours every week.",
    image: "https://images.pexels.com/photos/16380906/pexels-photo-16380906.jpeg?auto=compress&cs=tinysrgb&w=1400",
  },
];

export default function Hero() {
  const heroRef = useRef(null);
  const inView = useInView(heroRef, { once: false, amount: 0.15 });
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    SLIDES.forEach((s) => {
      const img = new Image();
      img.src = s.image;
    });
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      setIdx((prev) => (prev + 1) % SLIDES.length);
    }, 3500);
    return () => clearInterval(id);
  }, []);

  const current = SLIDES[idx];

  return (
    <section ref={heroRef} id="top" className="relative flex min-h-[100dvh] items-center overflow-hidden bg-ink pt-24 text-white">
      <div className="pointer-events-none absolute right-[-18%] top-1/2 aspect-square w-[min(90vw,820px)] -translate-y-1/2" aria-hidden="true">
        {[100, 76, 52, 28].map((s) => (
          <span
            key={s}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-accent/20"
            style={{ width: `${s}%`, height: `${s}%` }}
          />
        ))}
        <motion.span
          animate={{ scale: [1, 1.08, 1], opacity: [0.22, 0.36, 0.22] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          className="absolute left-1/2 top-1/2 h-1/3 w-1/3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/30 blur-3xl will-change-transform"
        />
      </div>

      <div className="relative mx-auto w-full max-w-[1400px] px-5 pb-14 pt-4 sm:px-8 sm:pb-16">
        <div className="grid items-center gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-12">
          <div>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.6, ease: EASE }}
              className="text-base text-white/60 sm:text-lg"
            >
              IT Services &amp; Digital Marketing Company in Indore
            </motion.p>

            <h1 className="mt-5 min-h-[4.4em] text-[clamp(2rem,4.3vw,4.25rem)] font-medium leading-[1.1] tracking-tighter sm:h-[2.28em] sm:min-h-0">
              <span className="block sm:whitespace-nowrap">
                <span className="mr-[0.24em] inline-block overflow-hidden align-bottom pb-[0.04em]">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={current.lead}
                      initial={{ y: "100%", opacity: 0 }}
                      animate={{ y: "0%", opacity: 1 }}
                      exit={{ y: "-100%", opacity: 0 }}
                      transition={{ duration: 0.4, ease: EASE }}
                      className="inline-block"
                    >
                      {current.lead}
                    </motion.span>
                  </AnimatePresence>
                </span>
                <span className="inline-block overflow-hidden align-bottom pb-[0.04em]">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={current.top}
                      initial={{ y: "100%", opacity: 0 }}
                      animate={{ y: "0%", opacity: 1 }}
                      exit={{ y: "-100%", opacity: 0 }}
                      transition={{ duration: 0.45, delay: 0.04, ease: EASE }}
                      className="inline-block"
                    >
                      {current.top}
                    </motion.span>
                  </AnimatePresence>
                </span>
              </span>

              <span className="mt-1 flex flex-wrap items-center sm:flex-nowrap sm:whitespace-nowrap">
                <motion.span
                  initial={{ opacity: 0, scale: 0.75 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.55, delay: 0.2, ease: EASE }}
                  className="mr-[0.24em] inline-flex h-[.78em] w-[1.7em] translate-y-[.03em] shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/[0.06]"
                  aria-hidden="true"
                >
                  <motion.span
                    animate={{ x: [-5, 5, -5] }}
                    transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
                    className="h-[.26em] w-[.26em] rounded-full bg-accent"
                  />
                </motion.span>

                <span className="mr-[0.24em] inline-block">That</span>

                <span className="inline-block overflow-hidden align-bottom pb-[0.04em]">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={current.bottom}
                      initial={{ y: "100%", opacity: 0 }}
                      animate={{ y: "0%", opacity: 1 }}
                      exit={{ y: "-100%", opacity: 0 }}
                      transition={{ duration: 0.45, delay: 0.08, ease: EASE }}
                      className="inline-block text-accent"
                    >
                      {current.bottom}
                    </motion.span>
                  </AnimatePresence>
                </span>
              </span>
            </h1>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
              transition={{ duration: 0.6, delay: 0.16, ease: EASE }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <Link
                to="/contact"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-accent px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink transition-all hover:bg-white active:scale-[0.98]"
              >
                Start a project
                <ArrowUpRight size={15} strokeWidth={2.5} aria-hidden="true" />
              </Link>
              <Link
                to="/works"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/25 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-white hover:bg-white/10"
              >
                View our work
              </Link>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 26, scale: 0.96 }}
            animate={inView ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 26, scale: 0.96 }}
            transition={{ duration: 0.7, delay: 0.18, ease: EASE }}
            className="group relative hidden lg:block"
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-white/10 bg-neutral-900 shadow-[0_30px_70px_rgba(0,0,0,0.65)]">
              <AnimatePresence mode="wait">
                <motion.img
                  key={current.image}
                  src={current.image}
                  alt={current.tag}
                  initial={{ opacity: 0, scale: 1.06 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.55, ease: EASE }}
                  className="h-full w-full object-cover object-center will-change-transform"
                />
              </AnimatePresence>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-transparent"
              />
              <div className="absolute bottom-5 left-6 right-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.tag}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.35, ease: EASE }}
                  >
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-ink/80 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-accent backdrop-blur-md">
                      <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                      {current.tag}
                    </span>
                    <p className="mt-2.5 min-h-[2.75rem] text-sm font-medium leading-snug text-white/90">
                      {current.caption}
                    </p>
                  </motion.div>
                </AnimatePresence>
                <div className="mt-3 flex items-center gap-1.5">
                  {SLIDES.map((s, i) => (
                    <button
                      key={s.tag}
                      type="button"
                      aria-label={`Show slide ${i + 1}: ${s.tag}`}
                      onClick={() => setIdx(i)}
                      className={`h-1 rounded-full transition-all duration-300 ${
                        i === idx ? "w-7 bg-accent" : "w-2.5 bg-white/25 hover:bg-white/50"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.6, delay: 0.24, ease: EASE }}
          className="mt-14 flex flex-wrap items-center gap-4 border-t border-white/10 pt-8 sm:gap-5"
        >
          <div className="group flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-3.5 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/40 hover:bg-white/[0.06]">
            <span className="text-3xl font-semibold tracking-tight text-accent sm:text-4xl">
              10+
            </span>
            <span className="h-8 w-px bg-white/15" aria-hidden="true" />
            <span className="text-xs leading-snug text-white/65 sm:text-sm">
              <strong className="block font-medium text-white/90">Years of building</strong>
              software &amp; brands
            </span>
          </div>

          <div className="group flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-3.5 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/40 hover:bg-white/[0.06]">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent transition-transform duration-300 group-hover:scale-110">
              <ShieldCheck size={20} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                {["CMMI", "ISO", "MSME"].map((badge) => (
                  <span
                    key={badge}
                    className="rounded-md border border-white/15 bg-white/5 px-2 py-0.5 text-[11px] font-bold tracking-wider text-white/90 transition-colors group-hover:border-accent/35"
                  >
                    {badge}
                  </span>
                ))}
              </div>
              <p className="mt-1.5 text-xs text-white/55">Recognized &amp; certified</p>
            </div>
          </div>
          <a
            href="#company"
            aria-label="Scroll to company section"
            className="group ml-auto inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/[0.04] py-2 pl-4 pr-2 text-xs font-medium uppercase tracking-widest text-white/70 transition-all hover:border-accent/60 hover:bg-white/[0.08] hover:text-white"
          >
            <span>Scroll</span>
            <span className="grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-white/5 text-accent transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-ink">
              <motion.span
                animate={{ y: [0, 3, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                className="inline-flex"
              >
                <ArrowDown size={14} strokeWidth={2.2} aria-hidden="true" />
              </motion.span>
            </span>
          </a>
        </motion.div>
      </div>
    </section>
  );
}
