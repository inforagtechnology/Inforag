import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ArrowUpRight, ChevronDown, Mail, Menu, Phone, X } from "lucide-react";
import { COMPANY, NAV, SERVICES, SERVICE_ROUTES } from "../data.js";
import { fetchSiteSettings } from "../lib/adminApi.js";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [pageVisibility, setPageVisibility] = useState({});
  const { pathname } = useLocation();

  useEffect(() => {
    let active = true;
    fetchSiteSettings()
      .then((s) => {
        if (active && s?.pageVisibility) setPageVisibility(s.pageVisibility);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const visibleNav = NAV.filter(([, to]) => pageVisibility[to] !== false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    const onResize = () => {
      if (window.innerWidth >= 1024) setOpen(false);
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

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b text-white backdrop-blur-md transition-colors duration-300 ${
          scrolled
            ? "border-white/15 bg-ink/95 shadow-lg shadow-black/25"
            : pathname.startsWith("/blog") ? "border-white/15 bg-ink shadow-sm shadow-black/15" : "border-white/10 bg-ink/75"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-4 px-5 sm:h-[72px] sm:px-8">
          <Link
            to="/"
            aria-label={`${COMPANY.name}, home`}
            title="Home"
            className="shrink-0 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            <img
              src="/logo-light.png"
              alt={COMPANY.name}
              width="121"
              height="40"
              className="h-8 w-auto object-contain sm:h-10"
            />
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-7 lg:flex lg:gap-9">
            {visibleNav.map(([label, to]) => (
              label === "Services" ? (
                <div key={label} className="group relative">
                  <NavLink
                    to={to}
                    className={({ isActive }) =>
                      `relative inline-flex items-center gap-1 py-1 text-sm font-medium transition-colors ${
                        isActive ? "text-white" : "text-white/75 hover:text-accent"
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {label}
                        <ChevronDown size={14} aria-hidden="true" />
                        <span
                          aria-hidden="true"
                          className={`absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-accent transition-transform duration-200 ${
                            isActive ? "scale-x-100" : "group-hover:scale-x-100 scale-x-0"
                          }`}
                        />
                      </>
                    )}
                  </NavLink>
                  <div className="invisible absolute left-1/2 top-full z-50 w-64 -translate-x-1/2 pt-4 opacity-0 transition-all duration-150 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                    <ul aria-label="Service pages" className="rounded-2xl border border-white/10 bg-ink p-2 shadow-xl shadow-black/30">
                      <li>
                        <NavLink
                          to={to}
                          className={({ isActive }) =>
                            `block rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-white/10 hover:text-accent ${
                              isActive ? "text-accent" : "text-white"
                            }`
                          }
                        >
                          All Services
                        </NavLink>
                      </li>
                      {SERVICES.map((service) => (
                        <li key={service.title}>
                          <NavLink
                            to={SERVICE_ROUTES[service.title]}
                            className={({ isActive }) =>
                              `block rounded-xl px-4 py-2.5 text-sm transition-colors hover:bg-white/10 hover:text-accent ${
                                isActive ? "text-accent" : "text-white/75"
                              }`
                            }
                          >
                            {service.title}
                          </NavLink>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
              <NavLink
                key={label}
                to={to}
                className={({ isActive }) =>
                  `relative py-1 text-sm font-medium transition-colors ${
                    isActive ? "text-white" : "text-white/75 hover:text-accent"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {label}
                    <span
                      aria-hidden="true"
className={`absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-accent transition-transform duration-200 ${
                            isActive ? "scale-x-100" : "group-hover:scale-x-100 scale-x-0"
                          }`}
                    />
                  </>
                )}
              </NavLink>
              )
            ))}
            <Link
              to="/contact"
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-accent bg-accent px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-ink transition-all hover:border-white hover:bg-white active:scale-[0.98]"
            >
              Start a project
              <ArrowUpRight size={14} strokeWidth={2.5} aria-hidden="true" />
            </Link>
          </nav>

          <div className="flex items-center gap-2 lg:hidden">
            <Link
              to="/contact"
              className="hidden rounded-full bg-accent px-4 py-2 text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:bg-white sm:inline-flex"
            >
              Start a project
            </Link>
            <button
              type="button"
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="mobile-nav-drawer"
              onClick={() => {
                setMobileServicesOpen(false);
                setOpen(true);
              }}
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
          className="fixed inset-0 z-[60] flex h-[100dvh] flex-col justify-between overflow-y-auto bg-ink p-5 text-white animate-fadeUp sm:p-8 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div className="flex items-center justify-between">
            <Link
              to="/"
              onClick={() => setOpen(false)}
              aria-label={`${COMPANY.name}, home`}
              title="Home"
              className="shrink-0"
            >
              <img
                src="/logo-light.png"
                alt={COMPANY.name}
                className="h-8 w-auto object-contain"
              />
            </Link>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/25 text-white transition-colors hover:border-accent hover:text-accent active:scale-95"
            >
              <X size={20} />
            </button>
          </div>

          <ul className="my-6 space-y-0.5">
            {visibleNav.map(([label, to]) => (
              label === "Services" ? (
                <li key={label} className="border-b border-white/10 py-3.5">
                  <button
                    type="button"
                    aria-expanded={mobileServicesOpen}
                    aria-controls="mobile-service-links"
                    onClick={() => setMobileServicesOpen((isOpen) => !isOpen)}
                    className={`flex w-full items-center justify-between text-left text-xl font-medium tracking-tight transition-colors hover:text-accent sm:text-2xl ${
                      pathname.startsWith("/services") ? "text-accent" : "text-white"
                    }`}
                  >
                    <span>{label}</span>
                    <ChevronDown
                      size={18}
                      aria-hidden="true"
                      className={`transition-transform duration-200 ${
                        mobileServicesOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {mobileServicesOpen && (
                    <ul
                      id="mobile-service-links"
                      aria-label="Service pages"
                      className="mt-3 space-y-1 border-l border-white/15 pl-4"
                    >
                      <li>
                        <NavLink
                          to={to}
                          onClick={() => setOpen(false)}
                          className={({ isActive }) =>
                            `block py-2 text-base font-medium transition-colors hover:text-accent ${
                              isActive ? "text-accent" : "text-white"
                            }`
                          }
                        >
                          All Services
                        </NavLink>
                      </li>
                      {SERVICES.map((service) => (
                        <li key={service.title}>
                          <NavLink
                            to={SERVICE_ROUTES[service.title]}
                            onClick={() => setOpen(false)}
                            className={({ isActive }) =>
                              `block py-2 text-base transition-colors hover:text-accent ${
                                isActive ? "text-accent" : "text-white/70"
                              }`
                            }
                          >
                            {service.title}
                          </NavLink>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ) : (
              <li key={label}>
                <NavLink
                  to={to}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `block border-b border-white/10 py-3.5 text-xl font-medium tracking-tight transition-colors hover:text-accent sm:text-2xl ${
                      isActive ? "text-accent" : "text-white"
                    }`
                  }
                >
                  {label}
                </NavLink>
              </li>
              )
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
            <Link
              to="/contact"
              onClick={() => setOpen(false)}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-accent py-3.5 text-center text-sm font-bold uppercase tracking-wider text-ink transition-colors hover:bg-white active:scale-[0.99]"
            >
              Start a project
              <ArrowUpRight size={16} strokeWidth={2.5} aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
