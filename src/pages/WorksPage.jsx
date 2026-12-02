import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import Works from "../components/Works.jsx";
import Partners from "../components/Partners.jsx";
import Credentials from "../components/Credentials.jsx";
import { PageHero, PageTransition } from "../components/PageShell.jsx";

export default function WorksPage() {
  return (
    <PageTransition>
      <PageHero
        label="Works"
        title="Digital products built for"
        accent="measurable impact."
        subtitle="Explore how we help teams ship faster platforms, higher-converting apps, and practical AI automation."
        image="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=85"
        imageLabel="Measurable Client Outcomes"
      >
        <div className="mt-8">
          <Link
            to="/contact"
            className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-accent px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink transition-all hover:bg-white active:scale-[0.98]"
          >
            Discuss your project
            <ArrowUpRight size={15} strokeWidth={2.5} aria-hidden="true" />
          </Link>
        </div>
      </PageHero>

      <Works />
      <Partners />
      <Credentials />
    </PageTransition>
  );
}
