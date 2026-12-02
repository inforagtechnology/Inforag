import { MotionConfig } from "framer-motion";
import Header from "./components/Header.jsx";
import Hero from "./components/Hero.jsx";
import Clients from "./components/Clients.jsx";
import Company from "./components/Company.jsx";
import ServicesScroll from "./components/ServicesScroll.jsx";
import Works from "./components/Works.jsx";
import Partners from "./components/Partners.jsx";
import StandOut from "./components/StandOut.jsx";
import Credentials from "./components/Credentials.jsx";
import Faq from "./components/Faq.jsx";
import Contact from "./components/Contact.jsx";
import Footer from "./components/Footer.jsx";
import WhatsApp from "./components/WhatsApp.jsx";
import ScrollControl from "./components/ScrollControl.jsx";

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ScrollControl />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-ink">Skip to content</a>
      <Header />
      <main id="main">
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
      </main>
      <Footer />
      <WhatsApp />
    </MotionConfig>
  );
}
