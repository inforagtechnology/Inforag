export const COMPANY = {
  name: "Inforag Technology",
  email: "info@inforag.com",
  phone: "+91 91652 34695",
  phoneHref: "tel:+919165234695",
  whatsapp: "https://wa.me/919165234695",
  offices: [
    { city: "Indore, India", address: "421 Fourth Floor, Shagun Tower, Rasoma Square, Vijay Nagar, Indore, Madhya Pradesh 452011", hours: "Mon–Sat, 10:00 AM–7:00 PM IST" },
    { city: "Glasgow, Scotland", address: "Unit 5, Polar House 12, Inverness Lane, Glasgow, Scotland GL14XX, United Kingdom", hours: "Mon–Fri, 9:00 AM–5:30 PM GMT/BST" },
  ],
};

export const NAV = [
  ["Company", "/company"],
  ["Services", "/services"],
  ["Works", "/works"],
  ["Blog", "/blog"],
  ["Careers", "/careers"],
  ["Contact Us", "/contact"],
];

export const IMAGES = {
  heroTeam: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1400&q=80",
  companyStudio: "https://images.unsplash.com/photo-1636202493079-22e07050b2ac?auto=format&fit=crop&w=1400&q=80",
  standOut: "https://images.unsplash.com/photo-1528901166007-3784c7dd3653?auto=format&fit=crop&w=1200&q=80",
};

export const SERVICES = [
  {
    group: "Automate",
    title: "AI Automation",
    image: "https://images.pexels.com/photos/16380906/pexels-photo-16380906.jpeg?auto=compress&cs=tinysrgb&w=1000",
    text: "Connect AI tools and business systems to reduce repetitive work and keep everyday processes moving.",
    detail: "We identify repetitive tasks and connect the tools your team already uses, then build practical automations that reduce manual handoffs. From AI assistants to document processing, each workflow is designed around your real business processes.",
    items: ["Workflow Automation", "AI Assistants & Chatbots", "CRM & Email Automation", "Document Processing", "System Integrations"],
  },
  {
    group: "Grow",
    title: "Digital Marketing",
    image: "https://images.pexels.com/photos/3183153/pexels-photo-3183153.jpeg?auto=compress&cs=tinysrgb&w=1000",
    text: "Reach the right audience and turn attention into enquiries with coordinated, measurable campaigns.",
    detail: "We plan and manage campaigns around your audience, goals, and budget. Bring social, paid media, and lead generation together, then use clear reporting to understand what is working and where to improve.",
    items: ["Social Media Marketing", "Paid Search & Social Ads", "Campaign Strategy", "Lead Generation", "Analytics & Reporting"],
  },
  {
    group: "Grow",
    title: "SEO & Content Marketing",
    image: "https://images.pexels.com/photos/15635401/pexels-photo-15635401.jpeg?auto=compress&cs=tinysrgb&w=1000",
    text: "Build lasting visibility with useful content, search optimization, and clear performance insights.",
    detail: "Build a stronger search presence with technical improvements, thoughtful keyword strategy, and useful content. We focus on attracting relevant visitors and measuring how organic visibility supports your business goals.",
    items: ["Technical & On-Page SEO", "Keyword Research", "Content Strategy", "Blog & Website Content", "Search Performance Reporting"],
  },
  {
    group: "Design",
    title: "Branding & Creative",
    image: "https://images.pexels.com/photos/326512/pexels-photo-326512.jpeg?auto=compress&cs=tinysrgb&w=1000",
    text: "Create a distinctive brand and consistent creative assets for every customer touchpoint.",
    detail: "Clarify what makes your business distinctive and translate it into a consistent visual identity. From brand direction and logos to campaign creative, we help your communications feel recognizable across channels.",
    items: ["Brand Strategy", "Logo & Visual Identity", "Social Media Creatives", "Campaign Design", "Print & Graphic Design"],
  },
  {
    group: "Grow",
    title: "E-Commerce Growth",
    image: "https://images.pexels.com/photos/6956903/pexels-photo-6956903.jpeg?auto=compress&cs=tinysrgb&w=1000",
    text: "Improve your online store with better product experiences, conversion-focused campaigns, and smarter follow-up.",
    detail: "Make the buying journey easier from product discovery through checkout. We improve storefronts and product pages, connect useful follow-up automations, and support campaigns that bring qualified shoppers to your store.",
    items: ["Shopify & WooCommerce", "Store Setup & Optimization", "Product Page Improvements", "Abandoned Cart Automation", "E-Commerce Campaigns"],
  },
  {
    group: "Build",
    title: "Websites & Landing Pages",
    image: "https://images.pexels.com/photos/37880001/pexels-photo-37880001.jpeg?auto=compress&cs=tinysrgb&w=1000",
    text: "Fast, clear websites and landing pages designed to support your marketing and convert visitors.",
    detail: "Give visitors a clear path from their first impression to taking action. We build responsive business websites and focused landing pages with straightforward content, fast performance, and room to grow.",
    items: ["Business Websites", "Campaign Landing Pages", "WordPress & CMS", "Conversion Optimization", "Website Support"],
  },
];

export const SERVICE_ROUTES = {
  "AI Automation": "/services/ai-automation",
  "Digital Marketing": "/services/digital-marketing",
  "SEO & Content Marketing": "/services/seo-content-marketing",
  "Branding & Creative": "/services/branding-creative",
  "E-Commerce Growth": "/services/ecommerce-growth",
  "Websites & Landing Pages": "/services/websites-landing-pages",
};

export const CLIENTS = ["Lumina", "Vertex", "Nimbus", "Orbital", "Stratus", "Aperture", "Northwind", "Helix"];

export const WORKS = [
  {
    client: "FreightLoop",
    title: "More Efficient Lead Follow-Up",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
    text: "An automated lead workflow connected enquiry forms, CRM records, and follow-up tasks in one process.",
    tags: ["AI & Automation", "CRM Workflows", "Lead Management"],
  },
  {
    client: "CareBridge",
    title: "A More Connected Campaign",
    image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80",
    text: "A digital campaign brought together audience research, social content, and lead capture for a clearer customer journey.",
    tags: ["Digital Marketing", "Social Media", "Lead Generation"],
  },
  {
    client: "Ledgerly",
    title: "Less Manual Document Handling",
    image: "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=1200&q=80",
    text: "An AI-assisted document workflow organized incoming files and routed key details to the right team.",
    tags: ["AI Automation", "Document Processing", "Integrations"],
  },
];

export const CREDENTIALS = [
  { title: "CMMI", text: "Our delivery follows CMMI-aligned processes, so quality and timelines stay predictable." },
  { title: "ISO", text: "ISO-recognized practices for information security and quality management." },
  { title: "MSME", text: "A registered Indian MSME with an in-house team focused on automation, marketing, and creative." },
  { title: "10+ years", text: "More than a decade helping growing businesses improve their digital presence and operations.", accent: true },
];

export const FAQS = [
  { q: "What does Inforag Technology do?", a: "We help businesses automate everyday workflows and grow online through AI automation, digital marketing, SEO, content, websites, e-commerce, and branding." },
  { q: "How do we get started?", a: "Book a discovery call. We learn about your goals, audience, and processes, then recommend a practical plan with clear deliverables, timelines, and pricing." },
  { q: "How do you price projects?", a: "We offer fixed-scope projects for automation and creative work, and monthly retainers for ongoing marketing, optimization, and support." },
  { q: "Who owns the work?", a: "Your approved brand assets, campaign materials, and workflow documentation are yours once the project is paid for." },
  { q: "Do you support work after launch?", a: "Yes. We can continue optimizing campaigns, maintaining websites, and improving automations as your needs evolve." },
  { q: "Where are you based?", a: "Our head office is in Vijay Nagar, Indore, India, with a branch office in Glasgow, Scotland. We work with clients across time zones." },
];

export const BUDGETS = ["Under $5k", "$5k – $15k", "$15k – $40k", "$40k+"];
