import { useRef, useState } from "react";
import { Facebook, Instagram, Linkedin, Send } from "lucide-react";
import { COMPANY } from "../data.js";

const SOCIAL = [
  [Linkedin, "LinkedIn", "https://www.linkedin.com/company/inforag-technology/posts/"],
  [Instagram, "Instagram", "https://www.instagram.com/info_rag/"],
  [Facebook, "Facebook", "https://www.facebook.com/inforagtechnology"],
];

export default function Footer() {
  const areaRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e) => {
    const el = areaRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--y", `${e.clientY - rect.top}px`);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    const el = areaRef.current;
    if (!el) return;
    el.style.setProperty("--x", "50%");
    el.style.setProperty("--y", "50%");
  };

  return (
    <footer className="relative overflow-hidden border-t border-neutral-200 bg-paper pt-12">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-8 px-5 sm:px-8 md:flex-row md:items-center md:justify-between">
        <a href="#top" aria-label={`${COMPANY.name}, back to top`} className="self-start">
          <img src="/logo.png" alt={COMPANY.name} className="h-12 w-auto object-contain" />
        </a>
        <ul className="flex gap-3">
          {SOCIAL.map(([Icon, l, h]) => (
            <li key={l}>
              <a
                href={h}
                target="_blank"
                rel="noreferrer"
                aria-label={l}
                className="grid h-10 w-10 place-items-center rounded-full border border-neutral-300 transition-colors hover:border-accent hover:bg-accent hover:text-ink"
              >
                <Icon size={17} />
              </a>
            </li>
          ))}
        </ul>
      </div>

      <p className="mx-auto mt-8 max-w-[1400px] px-5 text-xs text-neutral-500 sm:px-8">
        © {new Date().getFullYear()} All rights reserved to {COMPANY.name} &nbsp;|&nbsp;{" "}
        <a href="#contact" className="hover:text-ink">Terms &amp; Conditions</a> &nbsp;|&nbsp;{" "}
        <a href="#contact" className="hover:text-ink">Privacy Policy</a>
      </p>

      <div
        ref={areaRef}
        onMouseEnter={(e) => {
          handleMouseMove(e);
          setHovered(true);
        }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative mt-6 w-full cursor-none overflow-hidden pb-4 pt-6"
      >
        <div
          aria-hidden="true"
          className="relative w-full select-none text-center text-[27.5vw] font-extrabold leading-[0.8] tracking-[-0.04em]"
        >
          <span className="block text-[#e5e7eb]">inforag</span>
          <span
            className={`pointer-events-none absolute inset-0 block bg-clip-text text-transparent transition-opacity duration-300 ${
              hovered ? "opacity-100" : "opacity-0"
            }`}
            style={{
              backgroundImage:
                "radial-gradient(280px circle at var(--x, 50%) var(--y, 50%), #DA7844 0%, #B2531F 45%, transparent 78%)",
            }}
          >
            inforag
          </span>
        </div>

        <a
          href="#contact"
          aria-label="Connect with us"
          style={{
            left: "var(--x, 50%)",
            top: "var(--y, 50%)",
          }}
          className={`group absolute z-10 grid h-28 w-28 -translate-x-1/2 -translate-y-1/2 cursor-none place-items-center rounded-full transition-[left,top,opacity,transform] duration-150 ease-out active:scale-95 sm:h-36 sm:w-36 ${
            hovered ? "pointer-events-auto scale-100 opacity-100" : "pointer-events-none scale-75 opacity-0"
          }`}
        >
          <svg
            viewBox="0 0 140 140"
            className="h-full w-full animate-spinSlow will-change-transform"
            aria-hidden="true"
          >
            <defs>
              <path
                id="footer-connect-circle"
                d="M 70, 70 m -52, 0 a 52,52 0 1,1 104,0 a 52,52 0 1,1 -104,0"
              />
            </defs>
            <text className="fill-ink text-[10.8px] font-bold uppercase tracking-[0.22em]">
              <textPath href="#footer-connect-circle" startOffset="0%">
                CONNECT WITH US • CONNECT WITH US •
              </textPath>
            </text>
          </svg>
          <span className="absolute grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-[#FF8C42] via-[#DA7844] to-[#9A3F14] text-white shadow-[0_12px_32px_rgba(218,120,68,0.45)] ring-4 ring-accent/20 transition-all duration-300 group-hover:scale-105 group-hover:shadow-[0_16px_38px_rgba(218,120,68,0.6)] sm:h-20 sm:w-20">
            <Send
              size={22}
              strokeWidth={2}
              className="-translate-x-0.5 translate-y-0.5 transition-transform duration-300 group-hover:translate-x-0 group-hover:translate-y-0"
            />
          </span>
        </a>
      </div>
    </footer>
  );
}
