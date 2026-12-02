import { Link } from "react-router-dom";
import { WORKS } from "../data.js";
import { Reveal } from "./Reveal.jsx";

function Screen({ n }) {
  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-gradient-to-br from-neutral-800 to-neutral-950">
      <div className="absolute inset-[12%] overflow-hidden rounded-lg border border-white/15 bg-neutral-900 shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]">
        <div className="flex gap-1.5 border-b border-white/10 p-2.5">
          {[0, 1, 2].map((d) => (
            <span key={d} className="h-2 w-2 rounded-full bg-white/20" />
          ))}
        </div>
        <div className="space-y-2.5 p-4">
          <div className="h-16 rounded-md bg-accent" style={{ width: `${55 + n * 10}%` }} />
          <div className="h-2 w-4/5 rounded bg-white/20" />
          <div className="h-2 w-3/5 rounded bg-white/20" />
          <div className="grid grid-cols-3 gap-2 pt-2">
            {[0, 1, 2].map((c) => (
              <div key={c} className="h-10 rounded bg-white/10" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Works() {
  return (
    <section id="works" className="overflow-x-clip bg-ink text-white">
      <Reveal className="mx-auto max-w-[1400px] px-5 pt-24 sm:px-8 sm:pt-32">
        <p className="text-sm text-white/50">Works</p>
        <h2 className="mt-4 max-w-3xl text-[clamp(2.2rem,5vw,4rem)] font-medium leading-[1.05] tracking-tight">Results our clients can measure.</h2>
      </Reveal>
      <div className="mt-16 divide-y divide-white/10 border-t border-white/10">
        {WORKS.map((w, i) => (
          <Reveal as="article" key={w.client} className="group mx-auto grid max-w-[1400px] items-center gap-8 px-5 py-14 sm:px-8 md:grid-cols-2 md:gap-16 md:py-20">
            <div className={`relative ${i % 2 ? "md:order-2" : ""}`}>
              <Screen n={i} />
              <Link to="/contact" aria-label={`View case: ${w.client}`} className="absolute bottom-3 right-3 grid h-20 w-20 place-items-center rounded-full bg-accent text-center text-[11px] font-bold uppercase leading-tight tracking-wider text-ink shadow-lg transition-transform duration-300 hover:scale-105 active:scale-95 sm:-right-5 sm:bottom-6 sm:h-28 sm:w-28 sm:text-xs">View<br />case</Link>
            </div>
            <div className="max-w-md">
              <p className="text-3xl font-bold tracking-tight">{w.client}</p>
              <h3 className="mt-3 text-xl text-white/80">{w.title}</h3>
              <p className="mt-4 leading-relaxed text-white/60">{w.text}</p>
              <ul className="mt-6 flex flex-wrap gap-2">{w.tags.map((t) => <li key={t} className="rounded-full bg-white/10 px-4 py-1.5 text-xs">{t}</li>)}</ul>
            </div>
          </Reveal>
        ))}
      </div>
      <p className="mx-auto max-w-[1400px] px-5 pb-10 text-xs text-white/40 sm:px-8">Client names and figures are illustrative placeholders. Replace them with your approved project data.</p>
    </section>
  );
}
