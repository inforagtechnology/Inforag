import RevealText from "./RevealText.jsx";

export default function Company() {
  return (
    <section id="company" className="bg-paper py-24 sm:py-32">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <p className="text-sm text-neutral-500">Company</p>
        <RevealText className="mt-5 max-w-5xl text-[clamp(1.8rem,4.4vw,3.6rem)] font-medium leading-[1.12] tracking-tight" text="Inforag Technology brings websites, apps, marketing and branding under one roof. We started over a decade ago to give businesses complete digital growth, not just one-off IT work, so you work with one team instead of four vendors." />
      </div>
    </section>
  );
}
