import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { Navigate, Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import WhatsApp from "./components/WhatsApp.jsx";
import ScrollControl from "./components/ScrollControl.jsx";
import HomePage from "./pages/HomePage.jsx";
import { sendTelemetry, trackCtaClick } from "./lib/tracker.js";
import { fetchSiteSettings } from "./lib/adminApi.js";
import { applyRouteSeo } from "./lib/routeSeo.js";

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
const CustomPage = lazy(() => import("./pages/CustomPage.jsx"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage.jsx"));

function LegacyBlogRedirect() {
  const { slug } = useParams();
  return <Navigate to={slug ? `/blog/${slug}` : "/blog"} replace />;
}

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const isAdminRoute = location.pathname.startsWith("/admin");
  const enteredAtRef = useRef(Date.now());
  const maxScrollRef = useRef(0);
  const clickCountRef = useRef(0);
  const [redirects, setRedirects] = useState([]);

  // Load 301/URL Redirects from Admin Panel site_settings.redirects
  useEffect(() => {
    let active = true;
    fetchSiteSettings()
      .then((s) => {
        if (active && Array.isArray(s?.redirects)) setRedirects(s.redirects);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (isAdminRoute || !redirects.length) return;
    const match = redirects.find((r) => r?.from && r.to && r.from.trim() === location.pathname);
    if (match && match.to !== location.pathname) {
      navigate(match.to, { replace: true });
    }
  }, [location.pathname, redirects, isAdminRoute, navigate]);

  // Sync unique title, meta description, canonical & OG tags on route change
  useEffect(() => {
    applyRouteSeo(location.pathname);
  }, [location.pathname]);

  // First-party telemetry: pageview, scroll depth, duration, and CTA clicks
  useEffect(() => {
    if (isAdminRoute) return undefined;
    enteredAtRef.current = Date.now();
    maxScrollRef.current = 0;
    clickCountRef.current = 0;
    sendTelemetry({ eventType: "pageview", path: location.pathname });

    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (h > 0) {
        const pct = Math.min(100, Math.round((window.scrollY / h) * 100));
        if (pct > maxScrollRef.current) maxScrollRef.current = pct;
      }
    };
    const onClick = (e) => {
      clickCountRef.current += 1;
      const el = e.target?.closest?.("a, button");
      const label = el?.getAttribute?.("aria-label") || el?.textContent?.trim()?.slice(0, 60);
      if (el && label && el.matches('a[href="/contact"], button[type="submit"], a[href^="https://wa.me"]')) {
        trackCtaClick(label);
      }
    };
    let lastPingedScroll = -1;
    let lastPingedAt = 0;
    const sendExitPing = (force = false) => {
      const durationMs = Date.now() - enteredAtRef.current;
      const scrollDepthPct = maxScrollRef.current;
      if (!force && durationMs < 1500 && scrollDepthPct === 0) return;
      if (!force && scrollDepthPct === lastPingedScroll && Date.now() - lastPingedAt < 5000) return;
      lastPingedScroll = scrollDepthPct;
      lastPingedAt = Date.now();
      sendTelemetry(
        {
          eventType: "ping",
          path: location.pathname,
          durationMs,
          scrollDepthPct,
          clickCount: clickCountRef.current,
        },
        true
      );
    };
    const onVisChange = () => {
      if (document.visibilityState === "hidden") sendExitPing(true);
    };

    const onBeforeUnload = () => sendExitPing(true);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onClick);
    document.addEventListener("visibilitychange", onVisChange);
    window.addEventListener("beforeunload", onBeforeUnload);

    return () => {
      sendExitPing(false);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onVisChange);
      window.removeEventListener("beforeunload", onBeforeUnload);
    };
  }, [location.pathname, isAdminRoute]);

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
              <Route path="/blog/:category/:slug" element={<LegacyBlogRedirect />} />
              <Route path="/blog/:slug" element={<BlogArticlePage />} />
              <Route path="/careers" element={<CareersPage />} />
              <Route path="/p/:slug" element={<CustomPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </AnimatePresence>
        </Suspense>
      </main>
      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <WhatsApp />}
    </MotionConfig>
  );
}
