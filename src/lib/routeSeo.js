const SITE_URL = "https://www.inforag.com";
const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png`;

export const ROUTE_SEO = {
  "/": {
    title: "Inforag Technology | AI Automation & Digital Marketing",
    description:
      "Inforag Technology helps businesses automate workflows with AI and grow online through digital marketing, SEO, and content. Based in Indore, India.",
  },
  "/company": {
    name: "Company",
    title: "About Inforag Technology | Our Team, Process & Mission",
    description:
      "Learn about Inforag Technology — a CMMI-aligned, ISO-recognized team in Indore and Glasgow combining AI automation, marketing, and creative.",
  },
  "/services": {
    name: "Services",
    title: "Services | AI Automation, SEO, Digital Marketing & Web",
    description:
      "Explore our six core services: AI Automation, Digital Marketing, SEO & Content, Branding & Creative, E-Commerce Growth, and High-Converting Websites.",
  },
  "/services/ai-automation": {
    title: "AI Automation Services | Workflow, Chatbots & CRM | Inforag",
    description:
      "Automate repetitive tasks with custom AI workflows, chatbots, CRM & email automation, and document processing tailored to your business.",
  },
  "/services/digital-marketing": {
    title: "Digital Marketing Agency | Paid Ads & Lead Gen | Inforag",
    description:
      "Drive qualified enquiries with data-driven social media marketing, paid search, campaign strategy, and clear conversion reporting.",
  },
  "/services/seo-content-marketing": {
    title: "SEO & Content Marketing Services | Inforag Technology",
    description:
      "Grow organic visibility with technical & on-page SEO, keyword strategy, high-value content marketing, and transparent search reporting.",
  },
  "/services/branding-creative": {
    title: "Branding & Creative Design Services | Inforag Technology",
    description:
      "Build a memorable brand identity with strategy, logo design, social media creatives, and cohesive campaign visuals across every channel.",
  },
  "/services/ecommerce-growth": {
    title: "E-Commerce Growth Services | Shopify & WooCommerce | Inforag",
    description:
      "Scale your online store with Shopify & WooCommerce optimization, product page improvements, abandoned cart automation, and growth campaigns.",
  },
  "/services/websites-landing-pages": {
    title: "Website Design & Landing Pages | Inforag Technology",
    description:
      "Fast, mobile-responsive business websites and conversion-focused landing pages engineered to turn visitors into qualified leads.",
  },
  "/works": {
    name: "Works",
    title: "Works & Case Studies | Inforag Technology",
    description:
      "See how Inforag Technology simplifies workflows and drives measurable growth through AI automation, digital marketing, and modern web builds.",
  },
  "/blog": {
    name: "Blog",
    title: "The Inforag Blog | AI Automation, SEO & Growth Playbooks",
    description:
      "Practical playbooks and insights on AI automation, digital marketing, local SEO, social media, and building websites that convert.",
  },
  "/blog/category/ai-automation": {
    name: "AI Automation",
    title: "AI Automation Articles & Playbooks | Inforag Blog",
    description:
      "Guides and real-world workflows on AI automation, chatbots, CRM integrations, document processing, and operational efficiency.",
  },
  "/blog/category/digital-marketing": {
    name: "Digital Marketing",
    title: "Digital Marketing Guides & Strategies | Inforag Blog",
    description:
      "Actionable playbooks covering paid ads, social campaigns, lead generation funnels, analytics, and measurable marketing growth.",
  },
  "/blog/category/local-seo": {
    name: "Local SEO",
    title: "Local SEO Tips & Google Business Guides | Inforag Blog",
    description:
      "Rank higher in local search and Google Maps with Google Business Profile optimization, local citations, and geo-targeted SEO strategies.",
  },
  "/blog/category/seo": {
    name: "SEO",
    title: "SEO Guides, Technical Audits & Content Tips | Inforag Blog",
    description:
      "Learn technical SEO, on-page optimization, keyword research, structured data, and organic growth strategies that compound over time.",
  },
  "/blog/category/social-media": {
    name: "Social Media",
    title: "Social Media Marketing Playbooks | Inforag Blog",
    description:
      "Strategies for Instagram, LinkedIn, Facebook, and short-form video content designed to build brand authority and drive enquiries.",
  },
  "/blog/category/web-design-dev": {
    name: "Web Design & Dev",
    title: "Web Design & Development Insights | Inforag Blog",
    description:
      "Best practices for fast websites, conversion-focused landing pages, UX improvements, and modern web performance.",
  },
  "/careers": {
    name: "Careers",
    title: "Careers at Inforag Technology | Join Our Team in Indore",
    description:
      "Bring your ideas and grow with Inforag Technology. Apply for engineering, AI automation, digital marketing, and design roles.",
  },
  "/contact": {
    name: "Contact Us",
    title: "Contact Inforag Technology | Book a Discovery Call",
    description:
      "Get in touch with our Indore and Glasgow teams for AI automation, digital marketing, SEO, or website projects. Replies within one business day.",
  },
};

function upsertMeta(selector, attrs) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    Object.entries(attrs).forEach(([k, v]) => {
      if (k !== "content") el.setAttribute(k, v);
    });
    document.head.appendChild(el);
  }
  el.setAttribute("content", attrs.content);
}

function removeStaleArticleMeta() {
  document.head.querySelector('meta[property="article:published_time"]')?.remove();
  document.head.querySelector('script[data-schema="route-breadcrumb"]')?.remove();
}

export function applyRouteSeo(pathname) {
  if (typeof document === "undefined") return;
  if (pathname.startsWith("/admin") || pathname.startsWith("/p/")) return;

  // Individual blog articles manage their own specific title/canonical/JSON-LD
  const isBlogCategory = pathname === "/blog" || pathname.startsWith("/blog/category/");
  if (pathname.startsWith("/blog/") && !isBlogCategory) return;

  const cleanPath = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  const meta = ROUTE_SEO[cleanPath] || (isBlogCategory ? ROUTE_SEO["/blog"] : null);
  if (!meta) return;

  removeStaleArticleMeta();

  const canonicalUrl = `${SITE_URL}${cleanPath}`;
  document.title = meta.title;

  upsertMeta('meta[name="robots"]', { name: "robots", content: "index, follow" });
  upsertMeta('meta[name="description"]', { name: "description", content: meta.description });
  upsertMeta('meta[property="og:type"]', { property: "og:type", content: "website" });
  upsertMeta('meta[property="og:title"]', { property: "og:title", content: meta.title });
  upsertMeta('meta[property="og:description"]', { property: "og:description", content: meta.description });
  upsertMeta('meta[property="og:url"]', { property: "og:url", content: canonicalUrl });
  upsertMeta('meta[property="og:image"]', { property: "og:image", content: DEFAULT_OG_IMAGE });
  upsertMeta('meta[name="twitter:title"]', { name: "twitter:title", content: meta.title });
  upsertMeta('meta[name="twitter:description"]', { name: "twitter:description", content: meta.description });
  upsertMeta('meta[name="twitter:image"]', { name: "twitter:image", content: DEFAULT_OG_IMAGE });

  let canonical = document.head.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement("link");
    canonical.setAttribute("rel", "canonical");
    document.head.appendChild(canonical);
  }
  canonical.setAttribute("href", canonicalUrl);

  // Add BreadcrumbList JSON-LD for top-level subpages & blog categories
  // (Service subpages & individual blog articles emit their own richer BreadcrumbList)
  if (meta.name && cleanPath !== "/") {
    const items = [{ "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` }];
    if (cleanPath.startsWith("/blog/category/")) {
      items.push({ "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` });
      items.push({ "@type": "ListItem", position: 3, name: meta.name, item: canonicalUrl });
    } else {
      items.push({ "@type": "ListItem", position: 2, name: meta.name, item: canonicalUrl });
    }
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.setAttribute("data-schema", "route-breadcrumb");
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: items,
    });
    document.head.appendChild(script);
  }
}
