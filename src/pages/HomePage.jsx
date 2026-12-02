import Hero from "../components/Hero.jsx";
import Clients from "../components/Clients.jsx";
import Company from "../components/Company.jsx";
import ServicesScroll from "../components/ServicesScroll.jsx";
import Works from "../components/Works.jsx";
import Partners from "../components/Partners.jsx";
import StandOut from "../components/StandOut.jsx";
import Credentials from "../components/Credentials.jsx";
import Faq from "../components/Faq.jsx";
import Contact from "../components/Contact.jsx";
import { PageTransition } from "../components/PageShell.jsx";

export default function HomePage() {
  return (
    <PageTransition>
      <Hero />
      <Clients />
      <Company />
      <ServicesScroll />
      <Works />
      <Partners />
      <StandOut />
      <Credentials />
      <Faq />
      <Contact />
    </PageTransition>
  );
}
