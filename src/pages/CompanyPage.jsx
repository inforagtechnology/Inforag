import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import Company from "../components/Company.jsx";
import StandOut from "../components/StandOut.jsx";
import Credentials from "../components/Credentials.jsx";
import Partners from "../components/Partners.jsx";
import Faq from "../components/Faq.jsx";
import { PageHero, PageTransition } from "../components/PageShell.jsx";
import { Reveal } from "../components/Reveal.jsx";

const HIGHLIGHTS = [
  { value: "10+ Years", label: "Delivering software, apps, and digital growth campaigns" },
  { value: "2 Offices", label: "Headquartered in Indore, India with a branch in Glasgow, UK" },
  { value: "100%", label: "Source code, design files, and IP ownership transferred to you" },
  { value: "1 Team", label: "Design, engineering, and marketing working together under one roof" },
];

export default function CompanyPage() {
  return (
    <PageTransition>
      <PageHero
        label="Company"
        title="One accountable team for"
        accent="complete digital growth."
        subtitle="For over a decade, Inforag Technology has helped growing businesses design, build, and market digital products without juggling multiple vendors."
        image="https://images.unsplash.com/photo-1636202493079-22e07050b2ac?auto=format&fit=crop&w=1000&q=85"
        imageLabel="Indore & Glasgow Studio"
      >
        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            to="/contact"
            className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-accent px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink transition-all hover:bg-white active:scale-[0.98]"
          >
            Work with us
            <ArrowUpRight size={15} strokeWidth={2.5} aria-hidden="true" />
          </Link>
          <Link
            to="/services"
            className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/25 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-white hover:bg-white/10"
          >
            Explore services
          </Link>
        </div>
      </PageHero>

      <section className="border-b border-neutral-200 bg-mist py-14">
        <div className="mx-auto grid max-w-[1400px] gap-6 px-5 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
          {HIGHLIGHTS.map((h, i) => (
            <Reveal
              key={h.value}
              delay={i * 0.06}
              className="rounded-2xl border border-neutral-200 bg-white p-6"
            >
              <p className="text-3xl font-medium tracking-tight text-accentDark">{h.value}</p>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">{h.label}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <Company />
      <StandOut />
      <Credentials />
      <Partners />
      <Faq />
    </PageTransition>
  );
}
