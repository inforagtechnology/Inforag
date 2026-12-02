import { MessageCircle } from "lucide-react";
import { COMPANY } from "../data.js";

export default function WhatsApp() {
  return (
    <a href={COMPANY.whatsapp} target="_blank" rel="noreferrer" aria-label="Chat with us on WhatsApp" className="fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full border-2 border-accent bg-ink text-white shadow-xl transition-transform hover:scale-105">
      <MessageCircle size={26} />
    </a>
  );
}
