import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { FAQS } from "../data.js";
import { fetchSiteSettings } from "../lib/adminApi.js";
import { Reveal } from "./Reveal.jsx";

export default function Faq() {
  const [open, setOpen] = useState(0);
  const [liveFaqs, setLiveFaqs] = useState(null);

  useEffect(() => {
    let active = true;
    fetchSiteSettings()
      .then((s) => {
        if (active && Array.isArray(s?.faqs) && s.faqs.length > 0) setLiveFaqs(s.faqs);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const items = liveFaqs && liveFaqs.length > 0 ? liveFaqs : FAQS;

  // Inject dynamic FAQPage JSON-LD schema for Google Rich Results
  useEffect(() => {
    if (!items.length) return undefined;
    const valid = items.filter((f) => f?.q && f?.a);
    if (!valid.length) return undefined;
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.setAttribute("data-schema", "faqpage");
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: valid.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    });
    document.head.appendChild(script);
    return () => {
      script.remove();
    };
  }, [items]);
  return (
    <section id="faq" className="bg-mist py-24 sm:py-32">
      <div className="mx-auto max-w-[1100px] px-5 sm:px-8">
        <Reveal as="h2" className="text-[clamp(2rem,4.5vw,3.5rem)] font-medium tracking-tight">Frequently asked questions.</Reveal>
        <Reveal delay={0.08} className="mt-12 divide-y divide-neutral-300 border-y border-neutral-300">
          {items.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q} className="transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-black/[0.02]">
                <h3>
                  <button
                    type="button"
                    id={`fq-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`fp-${i}`}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    className="group grid w-full grid-cols-[2.5rem_1fr_auto] items-center gap-2 px-2 py-6 text-left sm:grid-cols-[3rem_1fr_auto]"
                  >
                    <span className="text-sm font-medium text-accentDark transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1.5">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="text-lg font-medium transition-[transform,color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-2.5 group-hover:text-accentDark sm:text-xl">
                      {f.q}
                    </span>
                    <span className="grid h-8 w-8 place-items-center rounded-full border border-neutral-300 text-neutral-600 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110 group-hover:border-accent group-hover:bg-accent group-hover:text-ink">
                      <Plus size={16} className={`transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${isOpen ? "rotate-45" : ""}`} aria-hidden="true" />
                    </span>
                  </button>
                </h3>
                <div id={`fp-${i}`} role="region" aria-labelledby={`fq-${i}`} className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                  <div className="min-h-0 overflow-hidden"><p className="max-w-3xl px-2 pb-6 pl-[2.75rem] leading-relaxed text-neutral-600 sm:pl-[3.75rem]">{f.a}</p></div>
                </div>
              </div>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
