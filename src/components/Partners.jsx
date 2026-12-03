import { motion } from "framer-motion";
import { CLIENTS } from "../data.js";
import RevealText from "./RevealText.jsx";

const EASE = [0.22, 1, 0.36, 1];

export default function Partners() {
  return (
    <section className="bg-ink pb-24 text-white sm:pb-32">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <RevealText
          dark
          className="mx-auto max-w-4xl text-center text-[clamp(1.7rem,3.8vw,3rem)] font-medium leading-[1.15] tracking-tight"
          text="For over a decade, we have joined forces with growing companies to shape a better future. Will yours be next?"
        />
        <ul className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 md:grid-cols-4">
          {CLIENTS.map((c, i) => (
            <motion.li
              key={c}
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: false, amount: "some" }}
              transition={{ duration: 0.5, delay: i * 0.05, ease: EASE }}
              className="group relative grid h-32 place-items-center overflow-hidden bg-ink text-xl font-bold tracking-tight text-white/50 transition-colors duration-300 hover:bg-neutral-900/90 hover:text-white"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-radial opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                style={{
                  background: "radial-gradient(circle at 50% 50%, rgba(218,120,68,0.16), transparent 70%)",
                }}
              />
              <span className="relative z-10 flex items-center gap-2.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 group-hover:scale-105">
                <span className="h-1.5 w-1.5 rounded-full bg-accent/50 transition-colors duration-300 group-hover:bg-accent" />
                <span>{c}</span>
              </span>
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-0.5 origin-center scale-x-0 bg-accent transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
              />
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
