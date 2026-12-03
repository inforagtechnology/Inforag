import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Award, Building2, Clock, ShieldCheck } from "lucide-react";
import { CREDENTIALS } from "../data.js";

const EASE = [0.22, 1, 0.36, 1];

const META = [
  { icon: Award, tag: "Process Maturity" },
  { icon: ShieldCheck, tag: "Security & Quality" },
  { icon: Building2, tag: "Registered Entity" },
  { icon: Clock, tag: "Track Record" },
];

export default function Credentials() {
  const headerRef = useRef(null);
  const headerInView = useInView(headerRef, { once: false, amount: 0.25 });

  return (
    <section className="bg-paper py-24 sm:py-32">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <div ref={headerRef} className="mx-auto max-w-2xl text-center">
          <h2 className="text-[clamp(2rem,4.5vw,3.5rem)] font-medium leading-[1.08] tracking-tight">
            {["Our", "Credentials."].map((word, idx) => (
              <span key={word} className="mr-[0.24em] inline-block overflow-hidden align-bottom pb-[0.04em] last:mr-0">
                <motion.span
                  initial={{ y: "110%", opacity: 0 }}
                  animate={headerInView ? { y: "0%", opacity: 1 } : { y: "110%", opacity: 0 }}
                  transition={{ duration: 0.55, delay: idx * 0.08, ease: EASE }}
                  className={`inline-block ${word === "Credentials." ? "text-accentDark" : ""}`}
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </h2>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={headerInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: 0.55, delay: 0.16, ease: EASE }}
            className="mt-3 text-base text-neutral-600 sm:text-lg"
          >
            Process-driven engineering, recognized security practices, and over a decade of consistent delivery.
          </motion.p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CREDENTIALS.map((c, i) => {
            const Icon = META[i]?.icon || Award;
            const tag = META[i]?.tag || "Credential";
            return (
              <motion.div
                key={c.title}
                initial={{ opacity: 0, y: 36, scale: 0.95 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: false, amount: "some" }}
                transition={{ duration: 0.55, delay: i * 0.09, ease: EASE }}
                className={`group relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-3xl border p-7 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-2 sm:p-8 ${
                  c.accent
                    ? "border-accent bg-gradient-to-br from-[#FF8C42] via-[#DA7844] to-[#C6632F] text-ink shadow-[0_18px_40px_rgba(218,120,68,0.22)] hover:shadow-[0_26px_55px_rgba(218,120,68,0.35)]"
                    : "border-neutral-200 bg-white text-ink hover:border-neutral-300 hover:shadow-[0_22px_50px_rgba(10,10,10,0.08)]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`grid h-11 w-11 place-items-center rounded-2xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-rotate-6 group-hover:scale-110 ${
                      c.accent
                        ? "bg-ink text-white"
                        : "bg-mist text-ink group-hover:bg-accent group-hover:text-ink"
                    }`}
                  >
                    <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <span
                    className={`text-xs font-bold uppercase tracking-widest transition-transform duration-300 group-hover:translate-x-0.5 ${
                      c.accent ? "text-ink/70" : "text-neutral-400"
                    }`}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>

                <div className="my-6 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1">
                  <p
                    className={`text-[11px] font-bold uppercase tracking-widest ${c.accent ? "text-ink/75" : "text-accentDark"
                      }`}
                  >
                    {tag}
                  </p>
                  <p className="mt-2 text-4xl font-medium tracking-tighter sm:text-[2.75rem]">
                    {c.title}
                  </p>
                </div>

                <p
                  className={`text-sm leading-relaxed ${c.accent ? "text-ink/85" : "text-neutral-600"
                    }`}
                >
                  {c.text}
                </p>

                {!c.accent && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-accent transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                  />
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
