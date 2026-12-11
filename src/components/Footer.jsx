import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Facebook, Instagram, Linkedin, Send } from "lucide-react";
import { COMPANY } from "../data.js";

const SOCIAL = [
  [Linkedin, "LinkedIn", "https://www.linkedin.com/company/inforag-technology/posts/"],
  [Instagram, "Instagram", "https://www.instagram.com/info_rag/"],
  [Facebook, "Facebook", "https://www.facebook.com/inforagtechnology"],
];

export default function Footer() {
  const areaRef = useRef(null);
  const circleRef = useRef(null);
  const targetRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (!hovered) return;
    let rafId = 0;
    const ease = 0.09;

    const tick = () => {
      const cur = currentRef.current;
      const tgt = targetRef.current;
      cur.x += (tgt.x - cur.x) * ease;
      cur.y += (tgt.y - cur.y) * ease;

      if (circleRef.current) {
        circleRef.current.style.transform = `translate3d(${cur.x}px, ${cur.y}px, 0) translate(-50%, -15%)`;
      }
      if (areaRef.current) {
        areaRef.current.style.setProperty("--x", `${cur.x}px`);
        areaRef.current.style.setProperty("--y", `${cur.y}px`);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [hovered]);

  const getLocalCoords = (e) => {
    const rect = areaRef.current?.getBoundingClientRect();
    if (!rect) return null;
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handleMouseEnter = (e) => {
    const pos = getLocalCoords(e);
    if (pos) {
      targetRef.current = { ...pos };
      currentRef.current = { ...pos };
      if (circleRef.current) {
        circleRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -15%)`;
      }
      if (areaRef.current) {
        areaRef.current.style.setProperty("--x", `${pos.x}px`);
        areaRef.current.style.setProperty("--y", `${pos.y}px`);
      }
    }
    setHovered(true);
  };

  const handleMouseMove = (e) => {
    const pos = getLocalCoords(e);
    if (pos) targetRef.current = pos;
  };

  return (
    <footer className="relative overflow-hidden border-t border-neutral-200 bg-paper pt-12">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-8 px-5 sm:px-8 md:flex-row md:items-center md:justify-between">
        <Link to="/" aria-label={`${COMPANY.name}, back to home`} className="self-start">
          <img src="/logo.png" alt={COMPANY.name} className="h-12 w-auto object-contain" />
        </Link>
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

        <nav className="flex gap-6 sm:gap-8 text-xs sm:text-sm font-medium text-neutral-600">
          <Link to="/company" className="hover:text-accent transition-colors">About Us</Link>
          <Link to="/services" className="hover:text-accent transition-colors">Services</Link>
          <Link to="/careers" className="hover:text-accent transition-colors">Careers</Link>
        </nav>
      </div>

      <p className="mx-auto mt-8 max-w-[1400px] px-5 text-xs text-neutral-500 sm:px-8">
        © {new Date().getFullYear()} All rights reserved to {COMPANY.name} &nbsp;|&nbsp;{" "}
        <Link to="/contact" className="hover:text-ink">Terms &amp; Conditions</Link> &nbsp;|&nbsp;{" "}
        <Link to="/contact" className="hover:text-ink">Privacy Policy</Link>
      </p>

      <div
        ref={areaRef}
        onMouseEnter={handleMouseEnter}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHovered(false)}
        className="relative mt-6 w-full cursor-none overflow-hidden pb-16 pt-6 sm:pb-20"
      >
        <div
          aria-hidden="true"
          className="relative w-full select-none text-center text-[27.5vw] font-extrabold leading-[0.8] tracking-[-0.04em]"
        >
          <span className="block text-[#f3f4f6]">inforag</span>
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

        <Link
          ref={circleRef}
          to="/contact"
          aria-label="Connect with us"
          className={`group absolute left-0 top-0 z-10 grid h-28 w-28 cursor-none place-items-center rounded-full transition-opacity duration-300 will-change-transform sm:h-36 sm:w-36 ${
            hovered ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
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
          <span className="absolute grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-[#FF8C42] via-[#DA7844] to-[#9A3F14] text-white shadow-[0_12px_32px_rgba(218,120,68,0.45)] ring-4 ring-accent/20 transition-transform duration-300 group-hover:scale-105 group-active:scale-95 sm:h-20 sm:w-20">
            <Send
              size={22}
              strokeWidth={2}
              className="-translate-x-0.5 translate-y-0.5 transition-transform duration-300 group-hover:translate-x-0 group-hover:translate-y-0"
            />
          </span>
        </Link>
      </div>
    </footer>
  );
}
