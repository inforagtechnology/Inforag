import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { NAV } from "../data.js";

export default function Header() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-ink/80 text-white backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-5 sm:px-8">
        <a href="#top" aria-label="Inforag Technology, home"><img src="/logo-light.png" alt="Inforag Technology" className="h-9 w-auto" /></a>
        <nav aria-label="Main" className="hidden items-center gap-9 md:flex">
          {NAV.map(([l, h]) => <a key={l} href={h} className="text-sm text-white/80 transition-colors hover:text-white">{l}</a>)}
          <a href="#contact" className="rounded-full border border-accent bg-accent px-5 py-2 text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:border-white hover:bg-white">Start a project</a>
        </nav>
        <button type="button" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)} className="grid h-11 w-11 place-items-center rounded-full border border-white/30 md:hidden"><Menu size={20} /></button>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 flex flex-col bg-ink p-6 md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="ml-auto grid h-11 w-11 place-items-center rounded-full border border-white/30"><X size={20} /></button>
          <ul className="mt-10 space-y-2">
            {NAV.map(([l, h]) => <li key={l}><a href={h} onClick={() => setOpen(false)} className="block py-3 text-4xl font-medium tracking-tight">{l}</a></li>)}
          </ul>
          <a href="#contact" onClick={() => setOpen(false)} className="mt-auto rounded-full bg-accent py-4 text-center text-sm font-bold uppercase tracking-wider text-ink">Start a project</a>
        </div>
      )}
    </header>
  );
}
