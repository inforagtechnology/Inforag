import { useState } from "react";
import { FAQS } from "../data.js";

export default function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="bg-mist py-24 sm:py-32">
      <div className="mx-auto max-w-[1100px] px-5 sm:px-8">
        <h2 className="text-[clamp(2rem,4.5vw,3.5rem)] font-medium tracking-tight">Frequently asked questions.</h2>
        <div className="mt-12 divide-y divide-neutral-300 border-y border-neutral-300">
          {FAQS.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q}>
                <h3>
                  <button type="button" id={`fq-${i}`} aria-expanded={isOpen} aria-controls={`fp-${i}`} onClick={() => setOpen(isOpen ? -1 : i)} className="grid w-full grid-cols-[3rem_1fr_auto] items-center gap-2 py-6 text-left">
                    <span className="text-sm font-medium text-accentDark">{String(i + 1).padStart(2, "0")}</span>
                    <span className="text-lg font-medium sm:text-xl">{f.q}</span>
                    <span className="text-xs text-neutral-500">{isOpen ? "Close" : "Open"}</span>
                  </button>
                </h3>
                <div id={`fp-${i}`} role="region" aria-labelledby={`fq-${i}`} className={`grid transition-[grid-template-rows] duration-300 ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                  <div className="overflow-hidden"><p className="max-w-3xl pb-6 pl-[3.5rem] leading-relaxed text-neutral-600">{f.a}</p></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
