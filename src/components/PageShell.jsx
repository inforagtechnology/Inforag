import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { useLocation } from "react-router-dom";
import SmartImage from "./SmartImage.jsx";
import { usePageContent } from "../lib/usePageContent.js";

const EASE = [0.22, 1, 0.36, 1];

/**
 * GPU-composited route transition wrapper.
 */
export function PageTransition({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.4, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Shared dark editorial hero for subpages, with masked word-by-word reveal,
 * breathing ambient glow, and a framed visual card.
 */
export function PageHero({ label, title, accent, subtitle, image, imageLabel, children }) {
  const heroRef = useRef(null);
  const location = useLocation();
  const live = usePageContent(location.pathname, { label, title, accent, subtitle });
  const inView = useInView(heroRef, { once: false, amount: 0.2 });
  const titleWords = live.title ? live.title.split(" ") : [];
  const accentWords = live.accent ? live.accent.split(" ") : [];

  return (
    <section ref={heroRef} className="relative flex min-h-[100dvh] items-center overflow-hidden bg-ink pb-16 pt-28 text-white sm:pb-20 sm:pt-32">
      <div
        className="pointer-events-none absolute right-[-14%] top-1/2 aspect-square w-[min(75vw,640px)] -translate-y-1/2"
        aria-hidden="true"
      >
        {[100, 74, 48].map((s, idx) => (
          <motion.span
            key={s}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: idx * 0.1, ease: EASE }}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-accent/20"
            style={{ width: `${s}%`, height: `${s}%` }}
          />
        ))}
        <motion.span
          animate={{ scale: [1, 1.1, 1], opacity: [0.2, 0.36, 0.2] }}
          transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute left-1/2 top-1/2 h-1/3 w-1/3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/25 blur-3xl will-change-transform"
        />
      </div>

      <div
        className={`relative mx-auto w-full max-w-[1400px] px-5 sm:px-8 ${
          image ? "grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14" : ""
        }`}
      >
        <div>
          <motion.p
            initial={{ opacity: 0, x: -14 }}
            animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: -14 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-accent sm:text-sm"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            {live.label}
          </motion.p>

          <h1 className="mt-4 max-w-4xl text-[clamp(2.4rem,6vw,5rem)] font-medium leading-[1.06] tracking-tighter">
            {titleWords.map((w, i) => (
              <span key={`${w}-${i}`} className="mr-[0.24em] inline-block align-bottom pb-[0.04em]">
                <motion.span
                  initial={{ y: "110%", opacity: 0 }}
                  animate={inView ? { y: "0%", opacity: 1 } : { y: "110%", opacity: 0 }}
                  transition={{ duration: 0.55, delay: 0.05 + i * 0.045, ease: EASE }}
                  className="inline-block"
                >
                  {w}
                </motion.span>
              </span>
            ))}
            {accentWords.map((w, i) => (
              <span
                key={`${w}-${i}`}
                className="mr-[0.24em] inline-block align-bottom pb-[0.04em] last:mr-0"
              >
                <motion.span
                  initial={{ y: "110%", opacity: 0 }}
                  animate={inView ? { y: "0%", opacity: 1 } : { y: "110%", opacity: 0 }}
                  transition={{
                    duration: 0.6,
                    delay: 0.05 + (titleWords.length + i) * 0.045,
                    ease: EASE,
                  }}
                  className="inline-block text-accent"
                >
                  {w}
                </motion.span>
              </span>
            ))}
          </h1>

          {live.subtitle && (
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.55, delay: 0.22, ease: EASE }}
              className="mt-6 max-w-2xl text-lg leading-relaxed text-white/70 sm:text-xl"
            >
              {live.subtitle}
            </motion.p>
          )}
          {children}
        </div>

        {image && (
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.94 }}
            animate={inView ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 28, scale: 0.94 }}
            transition={{ duration: 0.65, delay: 0.16, ease: EASE }}
            className="group relative max-w-md rounded-3xl border border-white/10 bg-neutral-900 shadow-[0_30px_70px_rgba(0,0,0,0.65)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-accent/40 lg:ml-auto lg:w-full"
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
              <SmartImage
                src={image}
                alt={imageLabel || label}
                loading="eager"
                className="h-full w-full"
                imgClassName="brightness-[0.84] contrast-[1.06] group-hover:scale-[1.06]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-ink/15"
              />
              {imageLabel && (
                <div className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-ink/80 px-3 py-1 text-[11px] font-medium text-white/90 backdrop-blur-md">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                  {imageLabel}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
