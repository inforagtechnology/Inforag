import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import RevealText from "./RevealText.jsx";
import { Reveal } from "./Reveal.jsx";
import { fetchSiteSettings } from "../lib/adminApi.js";

const EASE = [0.22, 1, 0.36, 1];
const DEFAULTS = {
  label: "Company",
  sideNote: "Over a decade helping businesses work smarter and grow online.",
  title: "Inforag Technology brings AI automation, digital marketing, and creative under",
  accent: "one roof.",
  body: "For over a decade, we have helped businesses simplify everyday processes and build a stronger online presence with one accountable team.",
};

export default function Company() {
  const headingRef = useRef(null);
  const headingInView = useInView(headingRef, { once: false, amount: 0.25 });
  const [copy, setCopy] = useState(DEFAULTS);

  useEffect(() => {
    let active = true;
    fetchSiteSettings()
      .then((s) => {
        if (active && s?.companyIntro) setCopy({ ...DEFAULTS, ...s.companyIntro });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="company" className="bg-paper py-24 sm:py-32">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-5 sm:px-8 lg:grid-cols-[260px_1fr] lg:gap-16">
        <Reveal className="flex flex-col justify-between gap-6">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-neutral-500">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              {copy.label}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-neutral-500">
              {copy.sideNote}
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
            {copy.title}{" "}
            <span className="relative inline-block text-accent">
              {copy.accent}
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
            text={copy.body}
          />
        </div>
      </div>
    </section>
  );
}
