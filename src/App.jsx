import { lazy, Suspense } from "react";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import WhatsApp from "./components/WhatsApp.jsx";
import ScrollControl from "./components/ScrollControl.jsx";
import HomePage from "./pages/HomePage.jsx";

const CompanyPage = lazy(() => import("./pages/CompanyPage.jsx"));
const ServicesPage = lazy(() => import("./pages/ServicesPage.jsx"));
const WorksPage = lazy(() => import("./pages/WorksPage.jsx"));
const ContactPage = lazy(() => import("./pages/ContactPage.jsx"));

export default function App() {
  const location = useLocation();

  return (
    <MotionConfig reducedMotion="user">
      <ScrollControl />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-ink"
      >
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Suspense fallback={<div className="min-h-screen bg-ink" aria-hidden="true" />}>
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<HomePage />} />
              <Route path="/company" element={<CompanyPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/works" element={<WorksPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AnimatePresence>
        </Suspense>
      </main>
      <Footer />
      <WhatsApp />
    </MotionConfig>
  );
}
