import { ArrowDown, ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { IMAGES } from "../data.js";
import SmartImage from "./SmartImage.jsx";

const EASE = [0.22, 1, 0.36, 1];

export default function Hero() {
  return (
    <section id="top" className="relative flex min-h-[92vh] items-center overflow-hidden bg-ink pt-24 text-white">
      <div className="pointer-events-none absolute right-[-18%] top-1/2 aspect-square w-[min(90vw,820px)] -translate-y-1/2" aria-hidden="true">
        {[100, 76, 52, 28].map((s) => <span key={s} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-accent/20" style={{ width: `${s}%`, height: `${s}%` }} />)}
        <motion.span
          animate={{ scale: [1, 1.08, 1], opacity: [0.22, 0.36, 0.22] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          className="absolute left-1/2 top-1/2 h-1/3 w-1/3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/30 blur-3xl will-change-transform"
        />
      </div>
      <div className="relative mx-auto w-full max-w-[1400px] px-5 pb-20 sm:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_290px]">
          <div>
            <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }} className="text-lg text-white/60 sm:text-xl">IT Services &amp; Digital Marketing Company in Indore</motion.p>
            <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.08, ease: EASE }} className="mt-5 max-w-5xl text-[clamp(2.8rem,7.4vw,6.2rem)] font-medium leading-[1] tracking-tighter">
              We Build Digital Products{" "}
              <span className="inline-flex h-[.85em] w-[1.9em] translate-y-[.08em] items-center justify-center rounded-full border border-white/25 bg-gradient-to-r from-white/20 to-white/5 align-baseline" aria-hidden="true"><span className="h-[.28em] w-[.28em] rounded-full bg-accent" /></span>{" "}
              That <span className="text-accent">Grow Businesses</span>
            </motion.h1>
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.16, ease: EASE }} className="mt-9 flex flex-wrap items-center gap-4">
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
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.18, ease: EASE }}
            className="group relative hidden lg:block"
          >
            <div className="rounded-3xl border border-white/15 bg-white/[0.04] p-2.5 shadow-2xl backdrop-blur-sm">
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl">
                <SmartImage
                  src={IMAGES.heroTeam}
                  alt="Inforag Technology engineering and design team"
                  loading="eager"
                  className="h-full w-full"
                  imgClassName="group-hover:scale-[1.06]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/15 to-transparent"
                />
                <div className="absolute bottom-4 left-4 right-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-ink/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-accent backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                    Inforag Studio
                  </span>
                  <p className="mt-2 text-sm font-medium leading-snug text-white">
                    Engineering, Design &amp; Growth in one team.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.24, ease: EASE }} className="mt-12 flex flex-wrap items-center gap-x-10 gap-y-6">
          <div className="flex items-center gap-3"><span className="text-4xl font-medium tracking-tight text-accent">10+</span><span className="text-sm leading-tight text-white/60">Years of building<br />software &amp; brands</span></div>
          <span className="hidden h-10 w-px bg-white/20 sm:block" />
          <div className="flex items-center gap-3"><span className="text-xl font-medium tracking-tight">CMMI · ISO · MSME</span><span className="text-sm leading-tight text-white/60">Recognized<br />&amp; certified</span></div>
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
