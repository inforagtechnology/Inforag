/**
 * Tailored dark-and-accent UI preview mockups for each of the 6 core services.
 */
export default function ServiceVisual({ index }) {
  switch (index) {
    case 0: // Website Development
      return (
        <div className="w-full max-w-[230px] rounded-xl border border-white/15 bg-neutral-900/90 p-3 shadow-2xl backdrop-blur-sm transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <div className="flex gap-1">
              <span className="h-2 w-2 rounded-full bg-accent" />
              <span className="h-2 w-2 rounded-full bg-white/25" />
              <span className="h-2 w-2 rounded-full bg-white/25" />
            </div>
            <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] text-white/60">99 / 100</span>
          </div>
          <div className="mt-3 space-y-2">
            <div className="h-10 rounded-lg bg-gradient-to-r from-accent/80 to-accent/30" />
            <div className="grid grid-cols-2 gap-2">
              <div className="h-9 rounded-md border border-white/10 bg-white/5" />
              <div className="h-9 rounded-md border border-white/10 bg-white/5" />
            </div>
            <div className="h-2 w-3/4 rounded bg-white/20" />
          </div>
        </div>
      );

    case 1: // Mobile App Development
      return (
        <div className="w-[140px] rounded-[24px] border-2 border-white/20 bg-neutral-900/95 p-2.5 shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1">
          <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-white/20" />
          <div className="space-y-2 rounded-2xl bg-ink/80 p-2.5">
            <div className="flex items-center justify-between">
              <span className="h-4 w-4 rounded-full bg-accent" />
              <span className="h-2 w-8 rounded bg-white/25" />
            </div>
            <div className="h-12 rounded-xl bg-gradient-to-br from-accent/80 to-accent/20" />
            <div className="space-y-1.5">
              <div className="h-2 w-full rounded bg-white/20" />
              <div className="h-2 w-2/3 rounded bg-white/15" />
            </div>
            <div className="flex gap-1.5 pt-1">
              <span className="h-5 flex-1 rounded-full bg-accent/90" />
              <span className="h-5 w-5 rounded-full bg-white/15" />
            </div>
          </div>
        </div>
      );

    case 2: // Digital Marketing
      return (
        <div className="w-full max-w-[230px] rounded-xl border border-white/15 bg-neutral-900/90 p-3.5 shadow-2xl backdrop-blur-sm transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1">
          <div className="flex items-center justify-between text-[10px] text-white/60">
            <span>Campaign ROI</span>
            <span className="font-bold text-accent">+148%</span>
          </div>
          <div className="mt-4 flex h-20 items-end gap-2">
            {[38, 55, 48, 72, 66, 95].map((h, i) => (
              <div
                key={i}
                className={`flex-1 rounded-t-md transition-all duration-500 ${
                  i === 5 ? "bg-accent" : "bg-white/20 group-hover:bg-white/30"
                }`}
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
          <div className="mt-3 flex justify-between border-t border-white/10 pt-2 text-[9px] text-white/50">
            <span>SEO</span>
            <span>PPC</span>
            <span>Social</span>
          </div>
        </div>
      );

    case 3: // UI UX & Branding
      return (
        <div className="w-full max-w-[230px] rounded-xl border border-white/15 bg-neutral-900/90 p-3.5 shadow-2xl backdrop-blur-sm transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1">
          <div className="flex items-center gap-2">
            <span className="h-6 w-6 rounded-full bg-accent" />
            <span className="h-6 w-6 rounded-full bg-white" />
            <span className="h-6 w-6 rounded-full border border-white/25 bg-ink" />
            <span className="ml-auto text-[10px] font-bold text-white/50">Aa Bb</span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <div className="col-span-2 h-14 rounded-lg border border-dashed border-accent/60 bg-accent/10" />
            <div className="h-14 rounded-lg bg-white/10" />
          </div>
          <div className="mt-2.5 flex gap-2">
            <span className="h-2.5 w-12 rounded-full bg-accent/80" />
            <span className="h-2.5 flex-1 rounded-full bg-white/15" />
          </div>
        </div>
      );

    case 4: // E-Commerce
      return (
        <div className="w-full max-w-[230px] rounded-xl border border-white/15 bg-neutral-900/90 p-3.5 shadow-2xl backdrop-blur-sm transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1">
          <div className="flex items-center justify-between border-b border-white/10 pb-2 text-[10px] text-white/60">
            <span>Storefront</span>
            <span className="rounded-full bg-accent px-2 py-0.5 text-[9px] font-bold text-ink">Checkout</span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {[0, 1].map((c) => (
              <div key={c} className="rounded-lg border border-white/10 bg-white/5 p-2">
                <div className={`h-10 rounded ${c === 0 ? "bg-accent/70" : "bg-white/15"}`} />
                <div className="mt-2 h-1.5 w-3/4 rounded bg-white/25" />
                <div className="mt-1 h-1.5 w-1/2 rounded bg-accent/80" />
              </div>
            ))}
          </div>
        </div>
      );

    default: // AI & IT Consulting
      return (
        <div className="w-full max-w-[230px] rounded-xl border border-white/15 bg-neutral-900/90 p-3.5 shadow-2xl backdrop-blur-sm transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1">
          <div className="flex items-center justify-between text-[10px] text-white/60">
            <span>Automation Flow</span>
            <span className="h-2 w-2 rounded-full bg-accent" />
          </div>
          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-lg border border-white/15 bg-white/5 text-[10px] text-white/70">API</span>
            <span className="h-0.5 flex-1 bg-gradient-to-r from-white/20 to-accent" />
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent text-[10px] font-bold text-ink">AI</span>
            <span className="h-0.5 flex-1 bg-gradient-to-r from-accent to-white/20" />
            <span className="grid h-9 w-9 place-items-center rounded-lg border border-white/15 bg-white/5 text-[10px] text-white/70">CRM</span>
          </div>
          <div className="mt-3 h-2 w-4/5 rounded bg-white/15" />
        </div>
      );
  }
}
