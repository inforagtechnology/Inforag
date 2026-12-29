import { useEffect, useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { COMPANY } from "../data.js";
import { fetchSiteSettings } from "../lib/adminApi.js";
import { trackChatbotClick, trackCtaClick } from "../lib/tracker.js";

export default function WhatsApp() {
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(null);
  const [whatsappUrl, setWhatsappUrl] = useState(COMPANY.whatsapp);
  const [faqs, setFaqs] = useState([]);

  useEffect(() => {
    let active = true;
    fetchSiteSettings()
      .then((s) => {
        if (!active || !s) return;
        if (s.whatsappUrl) setWhatsappUrl(s.whatsappUrl);
        if (Array.isArray(s.chatbotFaqs) && s.chatbotFaqs.length) setFaqs(s.chatbotFaqs);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (faqs.length === 0) {
    return (
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noreferrer"
        onClick={() => trackCtaClick("WhatsApp Floating Button")}
        aria-label="Chat with us on WhatsApp"
        className="group fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full border-2 border-accent bg-ink text-white shadow-[0_12px_30px_rgba(10,10,10,0.35)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:scale-105 hover:bg-accent hover:text-ink active:scale-95"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full border border-accent/50 opacity-0 transition-opacity group-hover:animate-ping group-hover:opacity-60"
        />
        <MessageCircle size={25} strokeWidth={2} />
      </a>
    );
  }

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {open && (
        <div className="w-80 max-w-[calc(100vw-2.5rem)] overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-ink px-5 py-4 text-white">
            <div>
              <p className="text-sm font-semibold">Quick Answers</p>
              <p className="text-[11px] text-white/60">Inforag Assistant</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close assistant" className="text-white/70 hover:text-accent">
              <X size={18} />
            </button>
          </div>
          <div className="max-h-72 space-y-2 overflow-y-auto p-4">
            {faqs.map((faq, i) => (
              <div key={i} className="rounded-xl border border-neutral-200 bg-mist/50">
                <button
                  type="button"
                  onClick={() => {
                    setActiveIdx(activeIdx === i ? null : i);
                    trackChatbotClick(faq.question);
                  }}
                  className="w-full px-3.5 py-2.5 text-left text-xs font-semibold text-ink hover:text-accentDark"
                >
                  {faq.question}
                </button>
                {activeIdx === i && (
                  <p className="border-t border-neutral-200 px-3.5 py-2.5 text-xs leading-relaxed text-neutral-600">
                    {faq.answer}
                  </p>
                )}
              </div>
            ))}
          </div>
          <div className="border-t border-neutral-200 p-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => trackCtaClick("WhatsApp Chat from Assistant")}
              className="flex min-h-[40px] w-full items-center justify-center rounded-full bg-accent text-xs font-bold uppercase tracking-wider text-ink hover:bg-ink hover:text-white"
            >
              Chat on WhatsApp
            </a>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open quick answers & WhatsApp"
        className="grid h-14 w-14 place-items-center rounded-full border-2 border-accent bg-ink text-white shadow-[0_12px_30px_rgba(10,10,10,0.35)] transition-all hover:scale-105 hover:bg-accent hover:text-ink"
      >
        {open ? <X size={24} /> : <MessageCircle size={25} />}
      </button>
    </div>
  );
}
