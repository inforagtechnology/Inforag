import { ArrowDown, ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];

export default function Hero() {
  return (
    <section id="top" className="relative flex min-h-[92vh] items-center overflow-hidden bg-ink pt-24 text-white">
      <div className="pointer-events-none absolute right-[-18%] top-1/2 aspect-square w-[min(90vw,820px)] -translate-y-1/2" aria-hidden="true">
        {[100, 76, 52, 28].map((s) => <span key={s} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-accent/20" style={{ width: `${s}%`, height: `${s}%` }} />)}
        <span className="absolute left-1/2 top-1/2 h-1/3 w-1/3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/25 blur-3xl" />
      </div>
      <div className="relative mx-auto w-full max-w-[1400px] px-5 pb-20 sm:px-8">
        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }} className="text-lg text-white/60 sm:text-xl">IT Services &amp; Digital Marketing Company in Indore</motion.p>
        <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.08, ease: EASE }} className="mt-5 max-w-5xl text-[clamp(2.8rem,8vw,6.5rem)] font-medium leading-[1] tracking-tighter">
          We Build Digital Products{" "}
          <span className="inline-flex h-[.85em] w-[1.9em] translate-y-[.08em] items-center justify-center rounded-full border border-white/25 bg-gradient-to-r from-white/20 to-white/5 align-baseline" aria-hidden="true"><span className="h-[.28em] w-[.28em] rounded-full bg-accent" /></span>{" "}
          That <span className="text-accent">Grow Businesses</span>
        </motion.h1>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.16, ease: EASE }} className="mt-9 flex flex-wrap items-center gap-4">
          <a
            href="#contact"
            className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-accent px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink transition-all hover:bg-white active:scale-[0.98]"
          >
            Start a project
            <ArrowUpRight size={15} strokeWidth={2.5} aria-hidden="true" />
          </a>
          <a
            href="#works"
            className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/25 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-white hover:bg-white/10"
          >
            View our work
          </a>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.24, ease: EASE }} className="mt-12 flex flex-wrap items-center gap-x-10 gap-y-6">
          <div className="flex items-center gap-3"><span className="text-4xl font-medium tracking-tight text-accent">10+</span><span className="text-sm leading-tight text-white/60">Years of building<br />software &amp; brands</span></div>
          <span className="hidden h-10 w-px bg-white/20 sm:block" />
          <div className="flex items-center gap-3"><span className="text-xl font-medium tracking-tight">CMMI · ISO · MSME</span><span className="text-sm leading-tight text-white/60">Recognized<br />&amp; certified</span></div>
          <a href="#services" className="ml-auto hidden items-center gap-2 text-sm text-white/70 transition-colors hover:text-white md:flex">Scroll <ArrowDown size={16} /></a>
        </motion.div>
      </div>
    </section>
  );
}
