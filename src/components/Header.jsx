import { useEffect, useState } from "react";
import { ArrowUpRight, Mail, Menu, Phone, X } from "lucide-react";
import { COMPANY, NAV } from "../data.js";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    const onResize = () => {
      if (window.innerWidth >= 768) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const ids = NAV.map(([, href]) => href.slice(1));
    const sections = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!sections.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActive(`#${visible[0].target.id}`);
      },
      { rootMargin: "-35% 0px -50% 0px", threshold: [0.1, 0.35] }
    );
    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b text-white backdrop-blur-md transition-colors duration-300 ${
          scrolled
            ? "border-white/15 bg-ink/95 shadow-lg shadow-black/25"
            : "border-white/10 bg-ink/75"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-4 px-5 sm:h-[72px] sm:px-8">
          <a
            href="#top"
            aria-label={`${COMPANY.name}, home`}
            className="shrink-0 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            <img
              src="/logo-light.png"
              alt={COMPANY.name}
              className="h-8 w-auto object-contain sm:h-10"
            />
          </a>

          <nav aria-label="Main" className="hidden items-center gap-7 md:flex lg:gap-9">
            {NAV.map(([label, href]) => {
              const isActive = active === href;
              return (
                <a
                  key={label}
                  href={href}
                  aria-current={isActive ? "location" : undefined}
                  className={`relative py-1 text-sm font-medium transition-colors ${
                    isActive ? "text-white" : "text-white/75 hover:text-white"
                  }`}
                >
                  {label}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-accent transition-transform duration-200 ${
                      isActive ? "scale-x-100" : "scale-x-0"
                    }`}
                  />
                </a>
              );
            })}
            <a
              href="#contact"
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-accent bg-accent px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-ink transition-all hover:border-white hover:bg-white active:scale-[0.98]"
            >
              Start a project
              <ArrowUpRight size={14} strokeWidth={2.5} aria-hidden="true" />
            </a>
          </nav>

          <div className="flex items-center gap-2 md:hidden">
            <a
              href="#contact"
              className="hidden rounded-full bg-accent px-4 py-2 text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:bg-white sm:inline-flex"
            >
              Start a project
            </a>
            <button
              type="button"
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="mobile-nav-drawer"
              onClick={() => setOpen(true)}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/25 text-white transition-colors hover:border-accent hover:text-accent active:scale-95"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div
          id="mobile-nav-drawer"
          data-lenis-prevent
          className="fixed inset-0 z-[60] flex h-[100dvh] flex-col justify-between overflow-y-auto bg-ink p-5 text-white animate-fadeUp sm:p-8 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div className="flex items-center justify-between">
            <a
              href="#top"
              onClick={() => setOpen(false)}
              aria-label={`${COMPANY.name}, home`}
              className="shrink-0"
            >
              <img
                src="/logo-light.png"
                alt={COMPANY.name}
                className="h-8 w-auto object-contain"
              />
            </a>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/25 text-white transition-colors hover:border-accent hover:text-accent active:scale-95"
            >
              <X size={20} />
            </button>
          </div>

          <ul className="my-8 space-y-1">
            {NAV.map(([label, href], idx) => (
              <li key={label}>
                <a
                  href={href}
                  onClick={() => setOpen(false)}
                  className="flex items-baseline justify-between border-b border-white/10 py-4 text-3xl font-medium tracking-tight transition-colors hover:text-accent sm:text-4xl"
                >
                  <span>{label}</span>
                  <span className="text-xs font-bold text-accent/80">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <div className="space-y-4">
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/70">
              <a
                href={`mailto:${COMPANY.email}`}
                className="inline-flex items-center gap-2 hover:text-white"
              >
                <Mail size={15} className="text-accent" />
                {COMPANY.email}
              </a>
              <a
                href={COMPANY.phoneHref}
                className="inline-flex items-center gap-2 hover:text-white"
              >
                <Phone size={15} className="text-accent" />
                {COMPANY.phone}
              </a>
            </div>
            <a
              href="#contact"
              onClick={() => setOpen(false)}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-accent py-3.5 text-center text-sm font-bold uppercase tracking-wider text-ink transition-colors hover:bg-white active:scale-[0.99]"
            >
              Start a project
              <ArrowUpRight size={16} strokeWidth={2.5} aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
    </>
  );
}
