import { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";
import { COMPANY } from "../data.js";
import { fetchSiteSettings } from "../lib/adminApi.js";
import { trackCtaClick } from "../lib/tracker.js";

export default function WhatsApp() {
  const [whatsappUrl, setWhatsappUrl] = useState(COMPANY.whatsapp);

  useEffect(() => {
    let active = true;
    fetchSiteSettings()
      .then((s) => {
        if (active && s?.whatsappUrl) setWhatsappUrl(s.whatsappUrl);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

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
