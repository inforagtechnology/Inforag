import { useEffect } from "react";
import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { PageHero, PageTransition } from "./PageShell.jsx";
import { Reveal } from "./Reveal.jsx";

export default function ServicePageLayout({ service }) {
  const { pathname } = useLocation();

  useEffect(() => {
    if (!service?.title) return undefined;
    const url = `https://www.inforag.com${pathname}`;
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.setAttribute("data-schema", "service");
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Service",
          name: service.title,
          serviceType: service.title,
          description: service.detail || service.text,
          url,
          provider: {
            "@type": "Organization",
            "@id": "https://www.inforag.com/#organization",
            name: "Inforag Technology",
            url: "https://www.inforag.com/",
          },
          areaServed: ["IN", "GB", "Worldwide"],
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: `${service.title} Capabilities`,
            itemListElement: (service.items || []).map((item) => ({
              "@type": "Offer",
              itemOffered: { "@type": "Service", name: item },
            })),
          },
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://www.inforag.com/" },
            { "@type": "ListItem", position: 2, name: "Services", item: "https://www.inforag.com/services" },
            { "@type": "ListItem", position: 3, name: service.title, item: url },
          ],
        },
      ],
    });
    document.head.appendChild(script);
    return () => {
      script.remove();
    };
  }, [service, pathname]);

  return (
    <PageTransition>
      <PageHero
        label={`${service.group} services`}
        title="Practical support for"
        accent={service.title}
        subtitle={service.text}
        image={service.image}
        imageLabel={service.title}
      >
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Link
            to="/contact"
            state={{ service: service.title }}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-accent px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink transition hover:bg-white"
          >
            Discuss this service <ArrowUpRight size={15} strokeWidth={2.5} aria-hidden="true" />
          </Link>
          <Link to="/services" className="inline-flex items-center gap-2 text-sm font-medium text-white/70 transition hover:text-white">
            <ArrowLeft size={15} aria-hidden="true" /> All services
          </Link>
        </div>
      </PageHero>

      <section className="bg-paper py-20 sm:py-28">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
            <Reveal>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">A practical approach</p>
              <h2 className="mt-4 text-4xl font-medium leading-tight tracking-tighter sm:text-5xl">
                Make progress that fits your business.
              </h2>
            </Reveal>
            <Reveal delay={0.08}>
              <p className="text-lg leading-relaxed text-ink/70">{service.detail}</p>
              <p className="mt-5 leading-relaxed text-ink/60">
                We’ll learn about your goals and current setup, recommend a clear scope, and work with your team through delivery and next steps.
              </p>
            </Reveal>
          </div>

          <div className="mt-16 grid gap-10 rounded-3xl bg-mist p-7 sm:p-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">What we can help with</p>
              <h2 className="mt-3 text-3xl font-medium tracking-tight">{service.title}</h2>
              <p className="mt-3 leading-relaxed text-ink/60">{service.text}</p>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {service.items.map((item) => (
                <li key={item} className="flex items-start gap-3 rounded-2xl border border-black/10 bg-white p-4">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent/15 text-accentDark">
                    <Check size={14} strokeWidth={2.5} aria-hidden="true" />
                  </span>
                  <span className="text-sm font-medium leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-3xl bg-ink p-8 text-white sm:flex-row sm:items-center sm:p-12">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Let’s get started</p>
              <h2 className="mt-3 max-w-2xl text-3xl font-medium tracking-tight sm:text-4xl">
                Have a goal in mind for {service.title}?
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/65">
                Tell us what you want to improve. We’ll discuss a practical plan, timeline, and estimate.
              </p>
            </div>
            <Link
              to="/contact"
              state={{ service: service.title }}
              className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-full bg-accent px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink transition hover:bg-white"
            >
              Get an estimate <ArrowUpRight size={15} strokeWidth={2.5} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
