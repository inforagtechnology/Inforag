import { motion } from "framer-motion";
import SmartImage from "./SmartImage.jsx";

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
 * Shared dark editorial hero for subpages, with a unique framed visual card.
 */
export function PageHero({ label, title, accent, subtitle, image, imageLabel, children }) {
  return (
    <section className="relative overflow-hidden bg-ink pb-20 pt-32 text-white sm:pb-24 sm:pt-40">
      <div
        className="pointer-events-none absolute right-[-14%] top-1/2 aspect-square w-[min(75vw,640px)] -translate-y-1/2"
        aria-hidden="true"
      >
        {[100, 74, 48].map((s) => (
          <span
            key={s}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-accent/20"
            style={{ width: `${s}%`, height: `${s}%` }}
          />
        ))}
        <span className="absolute left-1/2 top-1/2 h-1/3 w-1/3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/20 blur-3xl" />
      </div>

      <div
        className={`relative mx-auto max-w-[1400px] px-5 sm:px-8 ${
          image ? "grid items-center gap-10 lg:grid-cols-[1fr_340px] lg:gap-14" : ""
        }`}
      >
        <div>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="text-sm font-bold uppercase tracking-widest text-accent"
          >
            {label}
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.06, ease: EASE }}
            className="mt-4 max-w-4xl text-[clamp(2.5rem,6.5vw,5.25rem)] font-medium leading-[1.02] tracking-tighter"
          >
            {title} {accent && <span className="text-accent">{accent}</span>}
          </motion.h1>
          {subtitle && (
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12, ease: EASE }}
              className="mt-6 max-w-2xl text-lg leading-relaxed text-white/70 sm:text-xl"
            >
              {subtitle}
            </motion.p>
          )}
          {children}
        </div>

        {image && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.14, ease: EASE }}
            className="group relative max-w-sm rounded-3xl border border-white/15 bg-white/[0.04] p-2.5 shadow-2xl backdrop-blur-sm lg:ml-auto lg:w-full"
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
              <SmartImage
                src={image}
                alt={imageLabel || label}
                loading="eager"
                className="h-full w-full"
                imgClassName="group-hover:scale-[1.06]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/75 via-transparent to-transparent"
              />
              {imageLabel && (
                <div className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-ink/80 px-3 py-1 text-[11px] font-medium text-white/90 backdrop-blur-md">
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
