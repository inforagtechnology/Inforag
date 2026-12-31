import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { WORKS } from "../data.js";
import { fetchSiteSettings } from "../lib/adminApi.js";

const EASE = [0.22, 1, 0.36, 1];
const VIEWPORT = { once: false, amount: "some" };

function ScreenBody({ n }) {
  if (n === 0) {
    return (
      <div className="space-y-3 p-4">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-widest text-white/50">Lead Workflow</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-2.5 py-0.5 text-[10px] font-bold text-accent">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
            Connected
          </span>
        </div>
        <div className="flex h-16 items-end gap-1.5 rounded-lg bg-white/[0.04] p-2.5">
          {[42, 68, 52, 85, 60, 92, 74].map((h, idx) => (
            <motion.span
              key={idx}
              initial={{ scaleY: 0.2 }}
              whileInView={{ scaleY: 1 }}
              viewport={VIEWPORT}
              transition={{ duration: 0.5, delay: 0.1 + idx * 0.05, ease: EASE }}
              className={`flex-1 origin-bottom rounded-t ${idx === 5 ? "bg-accent" : "bg-white/20"}`}
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {["CRM", "Email", "Follow-up"].map((stat, sIdx) => (
            <motion.div
              key={stat}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT}
              transition={{ duration: 0.4, delay: 0.25 + sIdx * 0.06, ease: EASE }}
              className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-2 text-center text-[10px] font-medium text-white/75 transition-colors duration-300 group-hover:border-accent/30 group-hover:text-white"
            >
              {stat}
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  if (n === 1) {
    return (
      <div className="space-y-3 p-4">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-widest text-white/50">Campaign Dashboard</span>
          <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-[10px] font-bold text-accent">
            Live
          </span>
        </div>
        <div className="rounded-lg bg-gradient-to-r from-accent/85 to-accent/35 p-3 text-ink">
          <p className="text-[10px] font-bold uppercase tracking-wider opacity-75">Audience & Channel Plan</p>
          <p className="mt-0.5 text-sm font-bold">Campaign insights ready</p>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {["Search", "Social", "Content"].map((item, cIdx) => (
            <motion.div
              key={item}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT}
              transition={{ duration: 0.4, delay: 0.22 + cIdx * 0.06, ease: EASE }}
              className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-2 text-center text-[10px] font-medium text-white/75 transition-colors duration-300 group-hover:border-accent/30 group-hover:text-white"
            >
              {item}
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 p-4">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-widest text-white/50">AI Pipeline</span>
        <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-[10px] font-bold text-accent">
          Automated
        </span>
      </div>
      <div className="relative overflow-hidden rounded-lg border border-white/10 bg-white/[0.04] p-3">
        <motion.span
          aria-hidden="true"
          animate={{ y: ["-20%", "120%", "-20%"] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-accent to-transparent opacity-80"
        />
        <div className="space-y-2">
          <div className="h-2.5 w-3/4 rounded bg-accent/75" />
          <div className="h-2 w-full rounded bg-white/15" />
          <div className="h-2 w-2/3 rounded bg-white/15" />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {["OCR", "Validate", "Sync ERP"].map((step, stepIdx) => (
          <motion.div
            key={step}
            animate={{
              borderColor: ["rgba(255,255,255,0.1)", "rgba(218,120,68,0.6)", "rgba(255,255,255,0.1)"],
              color: ["rgba(255,255,255,0.7)", "#FFFFFF", "rgba(255,255,255,0.7)"],
            }}
            transition={{ duration: 2.4, delay: stepIdx * 0.6, repeat: Infinity, ease: "easeInOut" }}
            className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-2 text-center text-[10px] font-medium text-white/75"
          >
            {step}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function Screen({ n }) {
  const cardRef = useRef(null);

  const handleMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    el.style.setProperty("--mx", `${px * 100}%`);
    el.style.setProperty("--my", `${py * 100}%`);
    el.style.setProperty("--rx", `${(0.5 - py) * 8}deg`);
    el.style.setProperty("--ry", `${(px - 0.5) * 10}deg`);
  };

  const reset = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      style={{ perspective: "1000px" }}
      className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-neutral-800 to-neutral-950"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(280px circle at var(--mx, 50%) var(--my, 50%), rgba(218,120,68,0.22), transparent 70%)",
        }}
      />
      <div
        style={{
          transform: "rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))",
        }}
        className="absolute inset-[11%] overflow-hidden rounded-xl border border-white/15 bg-neutral-900/95 shadow-2xl transition-transform duration-200 ease-out will-change-transform"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-3 py-2.5">
          <div className="flex gap-1.5">
            {[0, 1, 2].map((d) => (
              <span
                key={d}
                className={`h-2 w-2 rounded-full transition-colors duration-300 ${
                  d === 0 ? "bg-accent/70 group-hover:bg-accent" : "bg-white/20"
                }`}
              />
            ))}
          </div>
          <span className="text-[9px] font-bold uppercase tracking-widest text-white/35">Live Preview</span>
        </div>
        <ScreenBody n={n} />
      </div>
    </div>
  );
}

export default function Works() {
  const headingRef = useRef(null);
  const headingInView = useInView(headingRef, { once: false, amount: 0.2 });
  const [liveWorks, setLiveWorks] = useState(null);

  useEffect(() => {
    let active = true;
    fetchSiteSettings()
      .then((s) => {
        if (active && Array.isArray(s?.works) && s.works.length > 0) {
          setLiveWorks(s.works);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const items = liveWorks && liveWorks.length > 0 ? liveWorks : WORKS;

  return (
    <section id="works" className="overflow-x-clip bg-ink text-white">
      <div ref={headingRef} className="mx-auto max-w-[1400px] px-5 pt-24 sm:px-8 sm:pt-32">
        <motion.p
          initial={{ opacity: 0, x: -12 }}
          animate={headingInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -12 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-white/50"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          Works
        </motion.p>
        <h2 className="mt-4 max-w-3xl text-[clamp(2.2rem,5vw,4rem)] font-medium leading-[1.08] tracking-tight">
          {["Results", "our", "clients", "can", "measure."].map((word, idx) => (
            <span key={word} className="mr-[0.24em] inline-block align-bottom pb-[0.04em] last:mr-0">
              <motion.span
                initial={{ y: "110%", opacity: 0 }}
                animate={headingInView ? { y: "0%", opacity: 1 } : { y: "110%", opacity: 0 }}
                transition={{ duration: 0.55, delay: idx * 0.06, ease: EASE }}
                className={`inline-block ${word === "measure." ? "text-accent" : ""}`}
              >
                {word}
              </motion.span>
            </span>
          ))}
        </h2>
      </div>

      <div className="mt-16 divide-y divide-white/10 border-t border-white/10">
        {items.map((w, i) => {
          const reversed = i % 2 === 1;
          const tags = Array.isArray(w.tags) ? w.tags : [];
          return (
            <article
              key={`${w.client}-${i}`}
              className="group mx-auto grid max-w-[1400px] items-center gap-8 px-5 py-14 sm:px-8 md:grid-cols-2 md:gap-16 md:py-20"
            >
              <motion.div
                initial={{ opacity: 0, y: 36, scale: 0.96 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={VIEWPORT}
                transition={{ duration: 0.65, ease: EASE }}
                className={`relative ${reversed ? "md:order-2" : ""}`}
              >
                <Screen n={i} />
                <motion.div
                  initial={{ opacity: 0, scale: 0.7 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={VIEWPORT}
                  transition={{ duration: 0.5, delay: 0.25, ease: EASE }}
                  className="absolute bottom-3 right-3 sm:-right-5 sm:bottom-6"
                >
                  <Link
                    to="/contact"
                    aria-label={`View case: ${w.client}`}
                    className="group/btn grid h-20 w-20 place-items-center rounded-full bg-accent text-center text-[11px] font-bold uppercase leading-tight tracking-wider text-ink shadow-[0_12px_32px_rgba(218,120,68,0.4)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-110 hover:bg-white active:scale-95 sm:h-28 sm:w-28 sm:text-xs"
                  >
                    <span className="flex flex-col items-center gap-1">
                      <ArrowUpRight size={15} className="transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                      <span>View case</span>
                    </span>
                  </Link>
                </motion.div>
              </motion.div>

              <div className="max-w-md">
                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={VIEWPORT}
                  transition={{ duration: 0.45, delay: 0.05, ease: EASE }}
                  className="text-xs font-bold uppercase tracking-[0.2em] text-accent"
                >
                  {String(i + 1).padStart(2, "0")} · Case Study
                </motion.p>
                <motion.p
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={VIEWPORT}
                  transition={{ duration: 0.5, delay: 0.1, ease: EASE }}
                  className="mt-2 text-3xl font-bold tracking-tight transition-colors duration-300 group-hover:text-accent"
                >
                  {w.client}
                </motion.p>
                <motion.h3
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={VIEWPORT}
                  transition={{ duration: 0.5, delay: 0.16, ease: EASE }}
                  className="mt-3 text-xl text-white/85"
                >
                  {w.title}
                </motion.h3>
                <motion.p
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={VIEWPORT}
                  transition={{ duration: 0.5, delay: 0.22, ease: EASE }}
                  className="mt-4 leading-relaxed text-white/60"
                >
                  {w.text}
                </motion.p>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {tags.map((t, tagIdx) => (
                    <motion.li
                      key={t}
                      initial={{ opacity: 0, y: 12, scale: 0.92 }}
                      whileInView={{ opacity: 1, y: 0, scale: 1 }}
                      viewport={VIEWPORT}
                      transition={{ duration: 0.4, delay: 0.26 + tagIdx * 0.06, ease: EASE }}
                      className="rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs text-white/80 transition-all duration-300 hover:-translate-y-0.5 hover:border-accent hover:bg-accent hover:text-ink group-hover:border-accent/40"
                    >
                      {t}
                    </motion.li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}
      </div>

      {!liveWorks && (
        <p className="mx-auto max-w-[1400px] px-5 pb-10 text-xs text-white/40 sm:px-8">
          Client names and case study examples are illustrative placeholders. Replace them with your approved project data.
        </p>
      )}
    </section>
  );
}
