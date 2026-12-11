import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { SERVICES, SERVICE_ROUTES } from "../data.js";
import Faq from "../components/Faq.jsx";
import { PageHero, PageTransition } from "../components/PageShell.jsx";
import { Reveal } from "../components/Reveal.jsx";
import SmartImage from "../components/SmartImage.jsx";

const GROUPS = ["All", ...new Set(SERVICES.map((s) => s.group))];

export default function ServicesPage() {
  const location = useLocation();
  const [group, setGroup] = useState(location.state?.group || "All");

  useEffect(() => {
    if (location.state?.group) setGroup(location.state.group);
  }, [location.state]);

  const filtered = group === "All" ? SERVICES : SERVICES.filter((s) => s.group === group);

  return (
    <PageTransition>
      <PageHero
        label="Services"
        title="Smarter systems."
        accent="Stronger digital growth."
        subtitle="Make everyday work easier with AI automation, and reach more customers with digital marketing, SEO, content, and conversion-focused websites."
        image="https://images.unsplash.com/photo-1555066931-bf19f8fd1085?auto=format&fit=crop&w=1000&q=85"
        imageLabel="AI Automation · Digital Marketing · Growth"
      />

      <section className="bg-mist py-20 sm:py-28">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter services by category">
              {GROUPS.map((g) => {
                const active = group === g;
                return (
                  <button
                    key={g}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setGroup(g)}
                    className={`rounded-full border px-5 py-2 text-xs font-bold uppercase tracking-wider transition-all ${
                      active
                        ? "border-ink bg-ink text-white"
                        : "border-neutral-300 bg-white text-neutral-700 hover:border-ink"
                    }`}
                  >
                    {g}
                  </button>
                );
              })}
            </div>
            <p className="text-sm text-neutral-500">
              Showing {filtered.length} of {SERVICES.length} services
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((s, i) => (
              <motion.article
                key={s.title}
                layout
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-neutral-200 bg-white transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-neutral-300 hover:shadow-[0_18px_40px_rgba(10,10,10,0.06)]"
              >
                <div>
                  <Link to={SERVICE_ROUTES[s.title]} aria-label={`Learn about ${s.title}`} className="block">
                    <div className="relative aspect-[16/10] overflow-hidden bg-ink">
                      <SmartImage
                        src={s.image}
                        alt={s.title}
                        className="h-full w-full"
                        imgClassName="brightness-[0.9] group-hover:scale-105"
                      />
                    </div>
                  </Link>
                  <div className="p-7 sm:p-8">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-neutral-500">
                        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                        {s.group}
                      </span>
                      <span className="text-2xl font-light text-neutral-300 transition-colors group-hover:text-accentDark">
                        {String(SERVICES.indexOf(s) + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h2 className="mt-5 text-3xl font-medium tracking-tight">
                      <Link to={SERVICE_ROUTES[s.title]} className="transition-colors hover:text-accentDark">
                        {s.title}
                      </Link>
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-neutral-600">{s.text}</p>
                    <ul className="mt-6 divide-y divide-neutral-200 border-t border-neutral-200 text-sm">
                      {s.items.map((it) => (
                        <li key={it} className="py-2.5 text-neutral-700">
                          {it}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 px-6 pb-7 sm:px-7 sm:pb-8">
                  <Link
                    to={SERVICE_ROUTES[s.title]}
                    className="inline-flex min-h-[42px] items-center justify-center gap-1 whitespace-nowrap rounded-full border border-neutral-300 bg-white px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-ink transition-all hover:border-ink hover:bg-mist active:scale-95"
                  >
                    Explore service
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </Link>
                  <Link
                    to="/contact"
                    state={{ service: s.title }}
                    className="group/btn inline-flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-ink py-2 pl-3 pr-1.5 text-[11px] font-bold uppercase tracking-wider text-white transition-all hover:bg-accent hover:text-ink active:scale-95"
                  >
                    Start project
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent text-ink transition-colors group-hover/btn:bg-ink group-hover/btn:text-white">
                      <ArrowUpRight size={12} />
                    </span>
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>

          <Reveal className="mt-16 flex flex-col items-start justify-between gap-6 rounded-3xl bg-ink p-8 text-white sm:flex-row sm:items-center sm:p-12">
            <div>
              <h2 className="text-2xl font-medium tracking-tight sm:text-3xl">
                Ready to automate work or grow your audience?
              </h2>
              <p className="mt-2 max-w-xl text-sm text-white/70 sm:text-base">
                Tell us what you want to improve and we will recommend a practical plan, timeline, and estimate.
              </p>
            </div>
            <Link
              to="/contact"
              className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-full bg-accent px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:bg-white"
            >
              Get an estimate
              <ArrowUpRight size={15} strokeWidth={2.5} />
            </Link>
          </Reveal>
        </div>
      </section>

      <Faq />
    </PageTransition>
  );
}
