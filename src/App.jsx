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
const AIAutomationPage = lazy(() => import("./pages/services/AIAutomationPage.jsx"));
const DigitalMarketingPage = lazy(() => import("./pages/services/DigitalMarketingPage.jsx"));
const SEOContentMarketingPage = lazy(() => import("./pages/services/SEOContentMarketingPage.jsx"));
const BrandingCreativePage = lazy(() => import("./pages/services/BrandingCreativePage.jsx"));
const ECommerceGrowthPage = lazy(() => import("./pages/services/ECommerceGrowthPage.jsx"));
const WebsitesLandingPagesPage = lazy(() => import("./pages/services/WebsitesLandingPagesPage.jsx"));
const WorksPage = lazy(() => import("./pages/WorksPage.jsx"));
const ContactPage = lazy(() => import("./pages/ContactPage.jsx"));
const BlogPage = lazy(() => import("./pages/BlogPage.jsx"));
const BlogArticlePage = lazy(() => import("./pages/BlogArticlePage.jsx"));
const AdminPage = lazy(() => import("./pages/AdminPage.jsx"));
const CareersPage = lazy(() => import("./pages/CareersPage.jsx"));

export default function App() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");

  return (
    <MotionConfig reducedMotion="user">
      <ScrollControl />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-ink"
      >
        Skip to content
      </a>
      {!isAdminRoute && <Header />}
      <main id="main">
        <Suspense fallback={<div className="min-h-screen bg-ink" aria-hidden="true" />}>
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<HomePage />} />
              <Route path="/company" element={<CompanyPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/services/ai-automation" element={<AIAutomationPage />} />
              <Route path="/services/digital-marketing" element={<DigitalMarketingPage />} />
              <Route path="/services/seo-content-marketing" element={<SEOContentMarketingPage />} />
              <Route path="/services/branding-creative" element={<BrandingCreativePage />} />
              <Route path="/services/ecommerce-growth" element={<ECommerceGrowthPage />} />
              <Route path="/services/websites-landing-pages" element={<WebsitesLandingPagesPage />} />
              <Route path="/works" element={<WorksPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/blog/category/:category" element={<BlogPage />} />
              <Route path="/blog/:category/:slug" element={<BlogArticlePage />} />
              <Route path="/blog/:slug" element={<BlogArticlePage />} />
              <Route path="/careers" element={<CareersPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AnimatePresence>
        </Suspense>
      </main>
      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <WhatsApp />}
    </MotionConfig>
  );
}
