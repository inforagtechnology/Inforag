import { Facebook, Instagram, Linkedin, Twitter } from "lucide-react";

const SOCIAL = [[Linkedin, "LinkedIn", "https://www.linkedin.com/"], [Instagram, "Instagram", "https://www.instagram.com/"], [Facebook, "Facebook", "https://www.facebook.com/"], [Twitter, "X (Twitter)", "https://x.com/"]];

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-neutral-200 bg-paper pt-12">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-8 px-5 sm:px-8 md:flex-row md:items-center md:justify-between">
        <img src="/logo.png" alt="Inforag Technology" className="h-12 w-auto self-start" />
        <ul className="flex gap-3">
          {SOCIAL.map(([Icon, l, h]) => <li key={l}><a href={h} target="_blank" rel="noreferrer" aria-label={l} className="grid h-10 w-10 place-items-center rounded-full border border-neutral-300 transition-colors hover:border-accent hover:bg-accent hover:text-ink"><Icon size={17} /></a></li>)}
        </ul>
      </div>
      <p className="mx-auto mt-8 max-w-[1400px] px-5 text-xs text-neutral-500 sm:px-8">© {new Date().getFullYear()} All rights reserved to Inforag Technology &nbsp;|&nbsp; <a href="#top" className="hover:text-ink">Terms &amp; Conditions</a> &nbsp;|&nbsp; <a href="#top" className="hover:text-ink">Privacy Policy</a></p>
      <p aria-hidden="true" className="pointer-events-none mt-4 select-none text-center text-[22vw] font-bold leading-[.8] tracking-tighter text-neutral-100">inforag<span className="text-accent">.</span></p>
    </footer>
  );
}
