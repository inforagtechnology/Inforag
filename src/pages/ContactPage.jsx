import Contact from "../components/Contact.jsx";
import Faq from "../components/Faq.jsx";
import { PageHero, PageTransition } from "../components/PageShell.jsx";

export default function ContactPage() {
  return (
    <PageTransition>
      <PageHero
        label="Contact Us"
        title="Ready when"
        accent="you are."
        subtitle="Book a discovery call or send your project brief. Our Indore and Glasgow teams respond within one business day."
      />
      <Contact />
      <Faq />
    </PageTransition>
  );
}
