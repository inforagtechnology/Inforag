import { useState } from "react";
import { Plus } from "lucide-react";
import { FAQS } from "../data.js";
import { Reveal } from "./Reveal.jsx";

export default function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="bg-mist py-24 sm:py-32">
      <div className="mx-auto max-w-[1100px] px-5 sm:px-8">
        <Reveal as="h2" className="text-[clamp(2rem,4.5vw,3.5rem)] font-medium tracking-tight">Frequently asked questions.</Reveal>
        <Reveal delay={0.08} className="mt-12 divide-y divide-neutral-300 border-y border-neutral-300">
          {FAQS.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q}>
                <h3>
                  <button type="button" id={`fq-${i}`} aria-expanded={isOpen} aria-controls={`fp-${i}`} onClick={() => setOpen(isOpen ? -1 : i)} className="group grid w-full grid-cols-[2.5rem_1fr_auto] items-center gap-2 py-6 text-left sm:grid-cols-[3rem_1fr_auto]">
                    <span className="text-sm font-medium text-accentDark">{String(i + 1).padStart(2, "0")}</span>
                    <span className="text-lg font-medium transition-colors group-hover:text-accentDark sm:text-xl">{f.q}</span>
                    <span className="grid h-8 w-8 place-items-center rounded-full border border-neutral-300 text-neutral-600 transition-colors group-hover:border-ink group-hover:text-ink">
                      <Plus size={16} className={`transition-transform duration-300 ${isOpen ? "rotate-45" : ""}`} aria-hidden="true" />
                    </span>
                  </button>
                </h3>
                <div id={`fp-${i}`} role="region" aria-labelledby={`fq-${i}`} className={`grid transition-[grid-template-rows] duration-300 ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                  <div className="overflow-hidden"><p className="max-w-3xl pb-6 pl-[2.5rem] leading-relaxed text-neutral-600 sm:pl-[3.5rem]">{f.a}</p></div>
                </div>
              </div>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
