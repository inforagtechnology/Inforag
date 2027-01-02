import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUp, ArrowUpRight, Facebook, Instagram, Linkedin, Mail, MapPin, Phone, Send } from "lucide-react";
import { COMPANY } from "../data.js";

function XIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function PinterestIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.017 2C6.486 2 2 6.486 2 12.017c0 4.242 2.64 7.868 6.37 9.317-.088-.792-.167-2.008.035-2.873.182-.78 1.172-4.97 1.172-4.97s-.299-.599-.299-1.484c0-1.39.806-2.428 1.81-2.428.853 0 1.265.64 1.265 1.408 0 .858-.546 2.14-.828 3.329-.236.996.5 1.808 1.48 1.808 1.778 0 3.144-1.874 3.144-4.58 0-2.393-1.72-4.068-4.176-4.068-2.845 0-4.515 2.134-4.515 4.34 0 .859.331 1.781.744 2.281.082.1.094.188.069.29-.075.313-.245.996-.278 1.135-.044.183-.145.222-.335.134-1.249-.581-2.03-2.407-2.03-3.874 0-3.154 2.292-6.052 6.608-6.052 3.469 0 6.165 2.473 6.165 5.776 0 3.447-2.173 6.22-5.19 6.22-1.013 0-1.965-.527-2.291-1.148l-.623 2.378c-.226.869-.835 1.958-1.244 2.621.937.29 1.931.446 2.962.446 5.531 0 10.017-4.486 10.017-10.017C22.034 6.486 17.548 2 12.017 2z" />
    </svg>
  );
}

function QuoraIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.071 2C6.47 2 2.4 5.915 2.4 11.464c0 5.55 4.07 9.464 9.671 9.464 1.334 0 2.58-.23 3.704-.647.826 1.212 1.883 1.955 3.428 1.955 1.073 0 1.933-.443 2.397-1.102l-.687-.913c-.292.256-.67.386-1.08.386-.808 0-1.366-.49-1.93-1.295 2.28-1.662 3.697-4.502 3.697-7.848C21.6 5.915 17.672 2 12.071 2zm0 16.05c-3.035 0-5.158-2.616-5.158-6.586 0-3.97 2.123-6.586 5.158-6.586 3.035 0 5.015 2.616 5.015 6.586 0 2.607-.944 4.655-2.467 5.74-.72-.892-1.564-1.454-2.704-1.454-.95 0-1.744.444-2.203 1.132l.69.92c.313-.265.69-.4 1.116-.4.544 0 .995.21 1.43.635-.285.01-.576.013-.877.013z" />
    </svg>
  );
}

function RedditIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5.8 11.33c.02.14.03.29.03.44 0 2.24-2.61 4.06-5.83 4.06s-5.83-1.82-5.83-4.06c0-.15.01-.3.03-.44a1.45 1.45 0 0 1-.57-1.15c0-.8.65-1.45 1.45-1.45.39 0 .74.15 1 .4.99-.71 2.34-1.17 3.84-1.22l.73-3.42a.36.36 0 0 1 .43-.28l2.4.51a1.02 1.02 0 1 1-.14.7l-2.06-.44-.64 2.98c1.46.06 2.77.52 3.74 1.22.26-.24.61-.39.99-.39.8 0 1.45.65 1.45 1.45 0 .47-.22.89-.57 1.15zM9.67 12.6a1.02 1.02 0 1 0 0 2.04 1.02 1.02 0 0 0 0-2.04zm4.66 0a1.02 1.02 0 1 0 0 2.04 1.02 1.02 0 0 0 0-2.04zm-.35 3.31c-.69.69-1.99.74-2.02.74s-1.33-.05-2.02-.74a.36.36 0 0 0-.51.51c.9.9 2.34.96 2.53.96s1.63-.06 2.53-.96a.36.36 0 0 0-.51-.51z" />
    </svg>
  );
}

function MediumIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M13.54 12a6.8 6.8 0 0 1-6.77 6.82A6.8 6.8 0 0 1 0 12a6.8 6.8 0 0 1 6.77-6.82A6.8 6.8 0 0 1 13.54 12zm7.42 0c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42zm2.94 0c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75c.66 0 1.19 2.58 1.19 5.75z" />
    </svg>
  );
}

function SubstackIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M22.539 8.242H1.46V5.406h21.08v2.836zM1.46 10.812V24L12 18.11 22.54 24V10.812H1.46zM22.54 0H1.46v2.836h21.08V0z" />
    </svg>
  );
}

function StackOverflowIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.986 21.865v-6.404h2.134V24H1.844v-8.539h2.13v6.404h15.012zM6.111 19.731H16.85v-2.137H6.111v2.137zm.259-4.852l10.48 2.189.451-2.07-10.478-2.187-.453 2.068zm1.359-5.056l9.705 4.53.903-1.95-9.706-4.53-.902 1.95zm2.715-4.785l8.217 6.855 1.359-1.62-8.216-6.853-1.36 1.618zM15.751 0l-1.746 1.294 6.405 8.604 1.746-1.294L15.749 0z" />
    </svg>
  );
}

const SOCIAL = [
  [Instagram, "Instagram", "https://www.instagram.com/info_rag/"],
  [Facebook, "Facebook", "https://www.facebook.com/inforagtechnology"],
  [XIcon, "X", "https://x.com/Inforag01"],
  [Linkedin, "LinkedIn", "https://www.linkedin.com/company/inforag-technology/posts/?feedView=all"],
  [PinterestIcon, "Pinterest", "https://in.pinterest.com/inforag/"],
  [QuoraIcon, "Quora", "https://www.quora.com/profile/Inforag-Technology"],
  [RedditIcon, "Reddit", "https://www.reddit.com/user/Inforag_technology/"],
  [MediumIcon, "Medium", "https://medium.com/@inforag_technology"],
  [SubstackIcon, "Substack", "https://substack.com/@inforagtechnology"],
  [StackOverflowIcon, "Stack Overflow", "https://stackoverflow.com/users/33383767/inforag-technology"],
];

const COMPANY_LINKS = [
  ["About Us", "/company"],
  ["Works", "/works"],
  ["Blog", "/blog"],
  ["Careers", "/careers"],
  ["Contact Us", "/contact"],
];

export default function Footer() {
  const areaRef = useRef(null);
  const circleRef = useRef(null);
  const targetRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    let rafId = 0;
    const ease = 0.08;
    const start = performance.now();

    const tick = (now) => {
      const rect = areaRef.current?.getBoundingClientRect();
      if (rect && !hovered) {
        const t = (now - start) / 1000;
        targetRef.current = {
          x: rect.width * (0.5 + 0.32 * Math.sin(t * 0.75)),
          y: rect.height * (0.42 + 0.14 * Math.cos(t * 1.15)),
        };
      }

      const cur = currentRef.current;
      const tgt = targetRef.current;
      cur.x += (tgt.x - cur.x) * ease;
      cur.y += (tgt.y - cur.y) * ease;

      if (circleRef.current) {
        circleRef.current.style.transform = `translate3d(${cur.x}px, ${cur.y}px, 0) translate(-50%, -25%)`;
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

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const indoreOffice = COMPANY.offices[0];

  return (
    <footer className="relative overflow-hidden border-t border-neutral-200 bg-paper pb-8 pt-2 sm:pb-10 sm:pt-4">
      {/* Top Interactive Watermark (Auto-moves, follows cursor on hover) */}
      <div
        ref={areaRef}
        onMouseEnter={handleMouseEnter}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHovered(false)}
        className="relative mb-6 w-full overflow-hidden pb-12 pt-4 sm:mb-8 sm:pb-16 sm:pt-6 md:cursor-none"
      >
        <div
          aria-hidden="true"
          className="relative w-full select-none text-center text-[27.5vw] font-extrabold leading-[0.8] tracking-[-0.04em]"
        >
          <span className="block text-[#f3f4f6]">inforag</span>
          <span
            className="pointer-events-none absolute inset-0 block bg-clip-text text-transparent transition-opacity duration-300 opacity-100"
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
          className="group absolute left-0 top-0 z-10 grid h-28 w-28 place-items-center rounded-full transition-opacity duration-300 will-change-transform sm:h-36 sm:w-36 md:cursor-none"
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

      <div className="mx-auto max-w-[1400px] px-4 sm:px-8">
        {/* Unified Dark Studio Card (Mobile & Desktop) */}
        <div className="overflow-hidden rounded-3xl border border-white/10 bg-ink text-white shadow-[0_24px_60px_rgba(10,10,10,0.18)]">
          {/* Top Split: Brand & CTA | Socials */}
          <div className="grid divide-y divide-white/10 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            <div className="flex flex-col justify-between gap-4 p-5 sm:p-7 lg:col-span-6">
              <div className="flex items-center justify-between gap-3">
                <Link to="/" aria-label={`${COMPANY.name}, back to home`} className="inline-block">
                  <img src="/logo-light.png" alt={COMPANY.name} width="109" height="36" className="h-8 w-auto object-contain sm:h-9" />
                </Link>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[10px] font-semibold text-white/80 sm:px-3 sm:text-[11px]">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                  Available
                </span>
              </div>

              <div>
                <h2 className="text-xl font-medium leading-snug tracking-tight text-white sm:text-2xl">
                  Have an idea worth <span className="text-accent">building?</span>
                </h2>
                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-white/60 sm:text-[13px]">
                  Partner with one accountable team for AI automation, digital marketing, and high-converting web products.
                </p>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  to="/contact"
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-accent px-5 py-2 text-xs font-bold uppercase tracking-wider text-ink transition-all hover:bg-white active:scale-[0.98] sm:min-h-[38px] sm:w-auto sm:px-4 sm:py-1.5"
                >
                  Start a project
                  <ArrowUpRight size={14} strokeWidth={2.5} aria-hidden="true" />
                </Link>
                <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
                  <a
                    href={`mailto:${COMPANY.email}`}
                    className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-white/90 transition-colors hover:border-accent/60 hover:text-accent sm:text-xs"
                  >
                    <Mail size={13} className="shrink-0 text-accent" aria-hidden="true" />
                    <span className="truncate sm:hidden">Email Us</span>
                    <span className="hidden truncate sm:inline">{COMPANY.email}</span>
                  </a>
                  <a
                    href={COMPANY.phoneHref}
                    className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-white/90 transition-colors hover:border-accent/60 hover:text-accent sm:text-xs"
                  >
                    <Phone size={13} className="shrink-0 text-accent" aria-hidden="true" />
                    <span className="truncate sm:hidden">Call Now</span>
                    <span className="hidden sm:inline">{COMPANY.phone}</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Right Split: Social Dock (5x2 on Mobile, Labeled Pills on Desktop) */}
            <div className="flex flex-col justify-between bg-white/[0.02] p-5 sm:p-7 lg:col-span-6">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">
                    Connect with us
                  </p>
                  <span className="hidden text-[10px] font-medium text-white/40 sm:inline">
                    Inforag Social
                  </span>
                </div>

                {/* Mobile 5x2 Icon Dock */}
                <ul className="mt-3 grid grid-cols-5 gap-2 sm:hidden" aria-label="Social media links">
                  {SOCIAL.map(([Icon, label, href]) => (
                    <li key={label}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={label}
                        title={label}
                        className="grid h-10 w-full place-items-center rounded-2xl border border-white/10 bg-white/5 text-white/85 transition-colors hover:border-accent hover:bg-accent hover:text-ink"
                      >
                        <Icon size={16} />
                      </a>
                    </li>
                  ))}
                </ul>

                {/* Desktop / Tablet Labeled Glass Pills */}
                <ul
                  className="mt-3 hidden gap-2 sm:grid sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3"
                  aria-label="Social media links"
                >
                  {SOCIAL.map(([Icon, label, href]) => (
                    <li key={label}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={label}
                        className="group flex items-center justify-between gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-white/90 transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/60 hover:bg-accent/15 hover:text-accent"
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/10 text-white transition-colors group-hover:bg-accent group-hover:text-ink">
                            <Icon size={12} />
                          </span>
                          <span className="truncate">{label}</span>
                        </span>
                        <ArrowUpRight
                          size={11}
                          className="shrink-0 text-white/40 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                          aria-hidden="true"
                        />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Bottom Hairline Cells: Explore · Indore Studio (Aligned 50/50 split) */}
          <div className="grid divide-y divide-white/10 border-t border-white/10 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            <div className="p-5 sm:p-6 lg:col-span-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">
                Explore
              </p>
              <ul className="mt-2.5 flex flex-wrap gap-1.5 sm:gap-2">
                {COMPANY_LINKS.map(([label, to]) => (
                  <li key={to}>
                    <Link
                      to={to}
                      className="group inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-white/80 transition-colors hover:border-accent/60 hover:bg-white/10 hover:text-accent sm:px-3.5 sm:text-xs"
                    >
                      <span>{label}</span>
                      <ArrowUpRight
                        size={12}
                        className="text-white/40 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {indoreOffice && (
              <div className="p-5 sm:p-6 lg:col-span-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">
                  Studio
                </p>
                <div className="mt-2.5 rounded-2xl border border-white/10 bg-white/5 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-white">
                      <MapPin size={12} className="text-accent" aria-hidden="true" />
                      {indoreOffice.city}
                    </span>
                    <span className="text-[10px] font-medium text-white/50">
                      {indoreOffice.hours}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-white/60">
                    {indoreOffice.address}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Legal & Back-to-top Strip */}
        <div className="mt-4 flex flex-col gap-2.5 text-[11px] text-neutral-500 sm:mt-6 sm:flex-row sm:items-center sm:justify-between sm:text-xs">
          <p>
            © {new Date().getFullYear()} {COMPANY.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <Link to="/contact" className="transition-colors hover:text-ink">
              Terms &amp; Conditions
            </Link>
            <span className="text-neutral-300" aria-hidden="true">|</span>
            <Link to="/contact" className="transition-colors hover:text-ink">
              Privacy Policy
            </Link>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-ink transition-colors hover:border-accent hover:bg-accent sm:px-3 sm:py-1.5 sm:text-[11px]"
            >
              Top <ArrowUp size={11} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
