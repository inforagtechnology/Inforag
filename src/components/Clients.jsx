import { CLIENTS } from "../data.js";
import { Reveal } from "./Reveal.jsx";

function Emblem({ index }) {
  const icons = [
    <circle cx="10" cy="10" r="6" stroke="currentColor" strokeWidth="2" fill="none" />,
    <polygon points="10,3 17,16 3,16" stroke="currentColor" strokeWidth="2" fill="none" />,
    <rect x="4" y="4" width="12" height="12" rx="3" stroke="currentColor" strokeWidth="2" fill="none" />,
    <path d="M4 10a6 6 0 1 0 12 0a6 6 0 1 0 -12 0 M10 4v12" stroke="currentColor" strokeWidth="1.8" fill="none" />,
    <path d="M3 13c2.5-4 5.5-4 7 0s4.5 4 7 0" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />,
    <path d="M10 3v14M3 10h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />,
    <path d="M4 15L10 4l6 11H4z" fill="currentColor" opacity="0.25" stroke="currentColor" strokeWidth="1.8" />,
    <path d="M6 5c4 2 4 8 0 10M14 5c-4 2-4 8 0 10" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />,
  ];
  return (
    <svg viewBox="0 0 20 20" className="h-5 w-5 shrink-0 text-accent transition-transform duration-300 group-hover:scale-110" aria-hidden="true">
      {icons[index % icons.length]}
    </svg>
  );
}

/* Placeholder wordmarks. Replace with real client logos. */
export default function Clients() {
  const items = [...CLIENTS, ...CLIENTS];
  return (
    <section aria-label="Our clients" className="overflow-hidden border-b border-neutral-200 bg-paper py-12 sm:py-14">
      <Reveal className="mx-auto mb-8 flex max-w-[1400px] items-center gap-4 px-5 sm:px-8">
        <span className="h-px flex-1 bg-neutral-200" aria-hidden="true" />
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-neutral-500">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          Trusted by growing businesses
        </p>
        <span className="h-px flex-1 bg-neutral-200" aria-hidden="true" />
      </Reveal>

      <div className="relative mx-auto max-w-[1400px] overflow-hidden pt-1 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
        <div
          className="flex w-max animate-marquee gap-5 pr-5 will-change-transform hover:[animation-play-state:paused]"
          aria-hidden="true"
        >
          {items.map((c, i) => (
            <div
              key={i}
              className="group flex shrink-0 items-center gap-3 rounded-2xl border border-neutral-200/90 bg-mist/60 px-6 py-3.5 text-lg font-semibold tracking-tight text-neutral-600 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-accent hover:bg-white hover:text-ink hover:shadow-[0_10px_24px_rgba(10,10,10,0.06)]"
            >
              <Emblem index={i % CLIENTS.length} />
              <span>{c}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
