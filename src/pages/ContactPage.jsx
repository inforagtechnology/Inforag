import Contact from "../components/Contact.jsx";
import Faq from "../components/Faq.jsx";
import { PageHero, PageTransition } from "../components/PageShell.jsx";
import { Reveal } from "../components/Reveal.jsx";
import SmartImage from "../components/SmartImage.jsx";
import { IMAGES } from "../data.js";

export default function ContactPage() {
  return (
    <PageTransition>
      <PageHero
        label="Contact Us"
        title="Ready when"
        accent="you are."
        subtitle="Book a discovery call or send your project brief. Our Indore and Glasgow teams respond within one business day."
        image="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1000&q=85"
        imageLabel="Replies in 1 Business Day"
      />
      <Contact />
      <section className="bg-paper pb-20">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
          <Reveal className="group relative overflow-hidden rounded-3xl border border-neutral-200">
            <SmartImage
              src={IMAGES.heroTeam}
              alt="Inforag Technology collaboration and project discovery"
              className="aspect-[16/8] sm:aspect-[21/7]"
              imgClassName="group-hover:scale-[1.03]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink/80 via-ink/35 to-transparent"
            />
            <div className="absolute bottom-6 left-6 max-w-lg text-white sm:bottom-10 sm:left-10">
              <p className="text-xs font-bold uppercase tracking-widest text-accent">Indore · Glasgow</p>
              <p className="mt-1 text-xl font-medium tracking-tight sm:text-3xl">
                Direct access to engineers, designers, and strategists.
              </p>
            </div>
          </Reveal>
        </div>
      </section>
      <Faq />
    </PageTransition>
  );
}
