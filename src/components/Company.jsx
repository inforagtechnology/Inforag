import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import RevealText from "./RevealText.jsx";
import { Reveal } from "./Reveal.jsx";

const EASE = [0.22, 1, 0.36, 1];

export default function Company() {
  const headingRef = useRef(null);
  const headingInView = useInView(headingRef, { once: false, amount: 0.25 });

  return (
    <section id="company" className="bg-paper py-24 sm:py-32">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-5 sm:px-8 lg:grid-cols-[260px_1fr] lg:gap-16">
        <Reveal className="flex flex-col justify-between gap-6">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-neutral-500">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              Company
            </p>
            <p className="mt-3 text-sm leading-relaxed text-neutral-500">
              Over a decade of engineering, design, and growth under one roof.
            </p>
          </div>
          <Link
            to="/company"
            className="group inline-flex w-fit items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:text-accentDark"
          >
            About us
            <span className="grid h-6 w-6 place-items-center rounded-full border border-neutral-300 transition-all duration-300 group-hover:scale-110 group-hover:border-accent group-hover:bg-accent group-hover:text-ink">
              <ArrowUpRight size={13} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </Link>
        </Reveal>

        <div ref={headingRef}>
          <motion.h2
            initial={{ opacity: 0, y: 24 }}
            animate={headingInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="max-w-4xl text-[clamp(2.1rem,4.5vw,3.75rem)] font-medium leading-[1.08] tracking-[-0.03em] text-ink"
          >
            Inforag Technology brings websites, apps, marketing and branding under{" "}
            <span className="relative inline-block text-accent">
              one roof.
              <motion.span
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                animate={headingInView ? { scaleX: 1 } : { scaleX: 0 }}
                transition={{ duration: 0.55, delay: 0.25, ease: EASE }}
                className="absolute inset-x-0 -bottom-1 h-1 origin-left rounded-full bg-accent/70"
              />
            </span>
          </motion.h2>

          <RevealText
            className="mt-8 max-w-3xl text-[clamp(1.2rem,2.1vw,1.65rem)] font-normal leading-[1.55] tracking-[-0.015em]"
            text="We started over a decade ago to give businesses complete digital growth, not just one-off IT work, so you work with one accountable team instead of four separate vendors."
          />
        </div>
      </div>
    </section>
  );
}
