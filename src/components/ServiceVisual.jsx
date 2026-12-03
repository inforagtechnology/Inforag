import { motion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];

/**
 * Tailored dark-and-accent UI preview mockups with live GPU-composited animations
 * for each of the 6 core services.
 */
export default function ServiceVisual({ index }) {
  switch (index) {
    case 0: // Website Development
      return (
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
          className="w-full max-w-[240px] rounded-2xl border border-white/15 bg-neutral-900/90 p-3.5 shadow-2xl backdrop-blur-sm will-change-transform"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <div className="flex gap-1.5">
              <span className="h-2 w-2 rounded-full bg-accent" />
              <span className="h-2 w-2 rounded-full bg-white/25" />
              <span className="h-2 w-2 rounded-full bg-white/25" />
            </div>
            <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[9px] font-bold text-accent">99 / 100</span>
          </div>
          <div className="mt-3 space-y-2.5">
            <motion.div
              initial={{ scaleX: 0.3, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.15, ease: EASE }}
              className="h-11 origin-left rounded-lg bg-gradient-to-r from-accent/85 to-accent/30"
            />
            <div className="grid grid-cols-2 gap-2">
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.25, ease: EASE }}
                className="h-10 rounded-md border border-white/10 bg-white/5"
              />
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.32, ease: EASE }}
                className="h-10 rounded-md border border-white/10 bg-white/5"
              />
            </div>
            <div className="h-2 w-3/4 rounded-full bg-white/20" />
          </div>
        </motion.div>
      );

    case 1: // Mobile App Development
      return (
        <motion.div
          animate={{ y: [0, -7, 0] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
          className="w-[148px] rounded-[26px] border-2 border-white/20 bg-neutral-900/95 p-2.5 shadow-2xl will-change-transform"
        >
          <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-white/20" />
          <div className="space-y-2.5 rounded-2xl bg-ink/85 p-2.5">
            <div className="flex items-center justify-between">
              <motion.span
                animate={{ scale: [1, 1.25, 1] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                className="h-4 w-4 rounded-full bg-accent"
              />
              <span className="h-2 w-8 rounded-full bg-white/25" />
            </div>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, delay: 0.15, ease: EASE }}
              className="h-14 rounded-xl bg-gradient-to-br from-accent/85 to-accent/20"
            />
            <div className="space-y-1.5">
              <div className="h-2 w-full rounded bg-white/20" />
              <div className="h-2 w-2/3 rounded bg-white/15" />
            </div>
            <div className="flex gap-1.5 pt-1">
              <span className="h-5 flex-1 rounded-full bg-accent/90" />
              <span className="h-5 w-5 rounded-full bg-white/15" />
            </div>
          </div>
        </motion.div>
      );

    case 2: // Digital Marketing
      return (
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut" }}
          className="w-full max-w-[240px] rounded-2xl border border-white/15 bg-neutral-900/90 p-4 shadow-2xl backdrop-blur-sm will-change-transform"
        >
          <div className="flex items-center justify-between text-[10px] text-white/60">
            <span>Campaign ROI</span>
            <span className="rounded-full bg-accent/15 px-2 py-0.5 font-bold text-accent">+148%</span>
          </div>
          <div className="mt-4 flex h-20 items-end gap-2">
            {[38, 55, 48, 72, 66, 95].map((h, i) => (
              <motion.div
                key={i}
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ duration: 0.5, delay: 0.12 + i * 0.06, ease: EASE }}
                className={`flex-1 origin-bottom rounded-t-md ${
                  i === 5 ? "bg-accent" : "bg-white/20"
                }`}
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
          <div className="mt-3 flex justify-between border-t border-white/10 pt-2 text-[9px] text-white/50">
            <span>SEO</span>
            <span>PPC</span>
            <span>Social</span>
          </div>
        </motion.div>
      );

    case 3: // UI UX & Branding
      return (
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 4.4, repeat: Infinity, ease: "easeInOut" }}
          className="w-full max-w-[240px] rounded-2xl border border-white/15 bg-neutral-900/90 p-4 shadow-2xl backdrop-blur-sm will-change-transform"
        >
          <div className="flex items-center gap-2">
            <motion.span
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
              className="h-6 w-6 rounded-full bg-accent"
            />
            <span className="h-6 w-6 rounded-full bg-white" />
            <span className="h-6 w-6 rounded-full border border-white/25 bg-ink" />
            <span className="ml-auto text-[10px] font-bold text-white/50">Aa Bb</span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, delay: 0.15, ease: EASE }}
              className="col-span-2 h-14 rounded-lg border border-dashed border-accent/60 bg-accent/10"
            />
            <div className="h-14 rounded-lg bg-white/10" />
          </div>
          <div className="mt-2.5 flex gap-2">
            <span className="h-2.5 w-12 rounded-full bg-accent/80" />
            <span className="h-2.5 flex-1 rounded-full bg-white/15" />
          </div>
        </motion.div>
      );

    case 4: // E-Commerce
      return (
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
          className="w-full max-w-[240px] rounded-2xl border border-white/15 bg-neutral-900/90 p-4 shadow-2xl backdrop-blur-sm will-change-transform"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-2 text-[10px] text-white/60">
            <span>Storefront</span>
            <motion.span
              animate={{ scale: [1, 1.07, 1] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
              className="rounded-full bg-accent px-2 py-0.5 text-[9px] font-bold text-ink"
            >
              Checkout
            </motion.span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {[0, 1].map((c) => (
              <motion.div
                key={c}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.15 + c * 0.08, ease: EASE }}
                className="rounded-lg border border-white/10 bg-white/5 p-2"
              >
                <div className={`h-10 rounded ${c === 0 ? "bg-accent/75" : "bg-white/15"}`} />
                <div className="mt-2 h-1.5 w-3/4 rounded bg-white/25" />
                <div className="mt-1 h-1.5 w-1/2 rounded bg-accent/80" />
              </motion.div>
            ))}
          </div>
        </motion.div>
      );

    default: // AI & IT Consulting
      return (
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 4.4, repeat: Infinity, ease: "easeInOut" }}
          className="w-full max-w-[240px] rounded-2xl border border-white/15 bg-neutral-900/90 p-4 shadow-2xl backdrop-blur-sm will-change-transform"
        >
          <div className="flex items-center justify-between text-[10px] text-white/60">
            <span>Automation Flow</span>
            <motion.span
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
              className="h-2 w-2 rounded-full bg-accent"
            />
          </div>
          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-lg border border-white/15 bg-white/5 text-[10px] text-white/70">API</span>
            <span className="relative h-0.5 flex-1 overflow-hidden bg-white/15">
              <motion.span
                animate={{ x: ["-100%", "200%"] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
                className="absolute inset-y-0 w-1/2 bg-accent"
              />
            </span>
            <motion.span
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
              className="grid h-10 w-10 place-items-center rounded-xl bg-accent text-[10px] font-bold text-ink shadow-[0_0_20px_rgba(218,120,68,0.45)]"
            >
              AI
            </motion.span>
            <span className="relative h-0.5 flex-1 overflow-hidden bg-white/15">
              <motion.span
                animate={{ x: ["-100%", "200%"] }}
                transition={{ duration: 1.6, delay: 0.4, repeat: Infinity, ease: "linear" }}
                className="absolute inset-y-0 w-1/2 bg-accent"
              />
            </span>
            <span className="grid h-9 w-9 place-items-center rounded-lg border border-white/15 bg-white/5 text-[10px] text-white/70">CRM</span>
          </div>
          <div className="mt-3 h-2 w-4/5 rounded bg-white/15" />
        </motion.div>
      );
  }
}
