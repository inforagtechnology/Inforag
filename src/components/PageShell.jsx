import { motion } from "framer-motion";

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
 * Shared dark editorial hero for subpages, matching the Home Hero aesthetic.
 */
export function PageHero({ label, title, accent, subtitle, children }) {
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

      <div className="relative mx-auto max-w-[1400px] px-5 sm:px-8">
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
    </section>
  );
}
