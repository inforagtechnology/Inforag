import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import RevealText from "./RevealText.jsx";
import { Reveal } from "./Reveal.jsx";

export default function Company() {
  return (
    <section id="company" className="bg-paper py-24 sm:py-32">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-5 sm:px-8 lg:grid-cols-[260px_1fr] lg:gap-16">
        <Reveal className="flex flex-col justify-between gap-6">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-neutral-500">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              Company
            </p>
            <p className="mt-3 text-sm leading-relaxed text-neutral-500">
              Over a decade of engineering, design, and growth under one roof.
            </p>
          </div>
          <Link
            to="/company"
            className="group inline-flex w-fit items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:text-accentDark"
          >
            About us
            <span className="grid h-6 w-6 place-items-center rounded-full border border-neutral-300 transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-ink">
              <ArrowUpRight size={13} />
            </span>
          </Link>
        </Reveal>

        <div>
          <Reveal
            as="h2"
            className="max-w-4xl text-[clamp(2.1rem,4.5vw,3.75rem)] font-medium leading-[1.08] tracking-[-0.03em] text-ink"
          >
            Inforag Technology brings websites, apps, marketing and branding under{" "}
            <span className="text-accent">one roof.</span>
          </Reveal>

          <RevealText
            className="mt-8 max-w-3xl text-[clamp(1.2rem,2.1vw,1.65rem)] font-normal leading-[1.55] tracking-[-0.015em]"
            text="We started over a decade ago to give businesses complete digital growth, not just one-off IT work, so you work with one accountable team instead of four separate vendors."
          />
        </div>
      </div>
    </section>
  );
}
