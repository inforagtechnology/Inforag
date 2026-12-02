import { CLIENTS } from "../data.js";

/* Placeholder wordmarks. Replace with real client logos. */
export default function Clients() {
  const items = [...CLIENTS, ...CLIENTS];
  return (
    <section aria-label="Our clients" className="overflow-hidden border-b border-neutral-200 bg-paper py-10">
      <p className="mb-6 text-center text-sm text-neutral-500">Trusted by growing businesses</p>
      <div className="flex w-max animate-marquee gap-16 text-2xl font-bold tracking-tight text-neutral-300" aria-hidden="true">
        {items.map((c, i) => <span key={i}>{c}</span>)}
      </div>
    </section>
  );
}
