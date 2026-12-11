import { motion } from "framer-motion";
import { ArrowUpRight, Globe2, Layers, ShieldCheck, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import Company from "../components/Company.jsx";
import StandOut from "../components/StandOut.jsx";
import Credentials from "../components/Credentials.jsx";
import Partners from "../components/Partners.jsx";
import Faq from "../components/Faq.jsx";
import { PageHero, PageTransition } from "../components/PageShell.jsx";

const EASE = [0.22, 1, 0.36, 1];

const HIGHLIGHTS = [
  { icon: Sparkles, value: "10+ Years", label: "Helping businesses automate work and grow online" },
  { icon: Globe2, value: "2 Offices", label: "Headquartered in Indore, India with a branch in Glasgow, UK" },
  { icon: ShieldCheck, value: "100%", label: "Your approved campaign assets and automation documentation belong to you" },
  { icon: Layers, value: "Expert Team", label: "Automation, marketing, and creative working together under one roof" },
];

export default function CompanyPage() {
  return (
    <PageTransition>
      <PageHero
        label="Company"
        title="One accountable team for"
        accent="smarter work and growth."
        subtitle="For over a decade, Inforag Technology has helped businesses streamline operations with AI automation and build visibility through digital marketing."
        image="https://images.unsplash.com/photo-1636202493079-22e07050b2ac?auto=format&fit=crop&w=1000&q=85"
        imageLabel="Indore & Glasgow Studio"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.18, ease: EASE }}
          className="mt-8 flex flex-wrap gap-4"
        >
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
        </motion.div>
      </PageHero>

      <section className="border-b border-neutral-200 bg-mist py-16">
        <div className="mx-auto grid max-w-[1400px] gap-5 px-5 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
          {HIGHLIGHTS.map((h, i) => {
            const Icon = h.icon;
            return (
              <motion.div
                key={h.value}
                initial={{ opacity: 0, y: 28, scale: 0.96 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: false, amount: "some" }}
                transition={{ duration: 0.5, delay: i * 0.08, ease: EASE }}
                className="group relative overflow-hidden rounded-3xl border border-neutral-200 bg-white p-6 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-neutral-300 hover:shadow-[0_18px_40px_rgba(10,10,10,0.06)]"
              >
                <div className="flex items-center justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-2xl bg-mist text-ink transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-rotate-6 group-hover:scale-110 group-hover:bg-accent">
                    <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <span className="text-xs font-bold text-neutral-400">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <p className="mt-5 text-3xl font-medium tracking-tight text-accentDark transition-transform duration-300 group-hover:translate-x-0.5">
                  {h.value}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600">{h.label}</p>
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-accent transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                />
              </motion.div>
            );
          })}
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
