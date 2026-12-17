import { htmlToText } from "../components/BlogContent.jsx";

export const BLOG_CATEGORIES = [
  { slug: "all", label: "All Articles" },
  { slug: "digital-marketing", label: "Digital Marketing" },
  { slug: "local-seo", label: "Local SEO" },
  { slug: "seo", label: "SEO" },
  { slug: "social-media", label: "Social Media" },
  { slug: "web-design-dev", label: "Web Design & Dev" },
  { slug: "ai-automation", label: "AI Automation" },
];

const CATEGORY_RULES = [
  {
    slug: "ai-automation",
    patterns: [
      /\bai\b/i,
      /\bartificial intelligence\b/i,
      /\bautomation\b/i,
      /\bworkflow\b/i,
      /\bchatbot/i,
      /\bllm\b/i,
      /\bmachine learning\b/i,
      /\bocr\b/i,
    ],
  },
  {
    slug: "local-seo",
    patterns: [
      /\blocal seo\b/i,
      /\bgoogle business profile\b/i,
      /\blocal search\b/i,
      /\bnear me\b/i,
      /\bgoogle maps\b/i,
    ],
  },
  {
    slug: "seo",
    patterns: [
      /\bseo\b/i,
      /\bsearch engine optimization\b/i,
      /\borganic search\b/i,
      /\bserp\b/i,
      /\bbacklink/i,
      /\bkeyword research\b/i,
    ],
  },
  {
    slug: "social-media",
    patterns: [
      /\bsocial media\b/i,
      /\binstagram\b/i,
      /\blinkedin\b/i,
      /\bfacebook\b/i,
      /\byoutube\b/i,
      /\breels\b/i,
      /\binfluencer\b/i,
    ],
  },
  {
    slug: "web-design-dev",
    patterns: [
      /\bweb design\b/i,
      /\bweb development\b/i,
      /\bwebsite\b/i,
      /\blanding page/i,
      /\bui\/ux\b/i,
      /\bfrontend\b/i,
      /\breact\b/i,
      /\be-?commerce\b/i,
    ],
  },
  {
    slug: "digital-marketing",
    patterns: [
      /\bdigital marketing\b/i,
      /\bmarketing\b/i,
      /\bpaid ads\b/i,
      /\bppc\b/i,
      /\blead generation\b/i,
      /\bcampaign/i,
      /\bconversion\b/i,
      /\btraffic\b/i,
    ],
  },
];

export function getCategoryBySlug(slug) {
  return BLOG_CATEGORIES.find((c) => c.slug === slug) || BLOG_CATEGORIES[0];
}

export function getPostCategory(post) {
  if (!post) return getCategoryBySlug("digital-marketing");

  if (post.category) {
    const normalized = String(post.category).trim().toLowerCase();
    const direct = BLOG_CATEGORIES.find(
      (c) => c.slug !== "all" && (c.slug === normalized || c.label.toLowerCase() === normalized)
    );
    if (direct) return direct;
  }

  const titleAndSlug = `${htmlToText(post.title || "")} ${String(post.slug || "").replace(/-/g, " ")}`;
  const fullText = `${titleAndSlug} ${htmlToText(post.excerpt || "")} ${htmlToText(post.content || "")}`;

  // Prioritize title & slug matches first so the primary topic wins
  for (const rule of CATEGORY_RULES) {
    if (rule.patterns.some((re) => re.test(titleAndSlug))) {
      return getCategoryBySlug(rule.slug);
    }
  }

  // Fallback to excerpt + content
  for (const rule of CATEGORY_RULES) {
    if (rule.patterns.some((re) => re.test(fullText))) {
      return getCategoryBySlug(rule.slug);
    }
  }

  return getCategoryBySlug("digital-marketing");
}

export function getArticlePath(post) {
  const cat = getPostCategory(post);
  return `/blog/${cat.slug}/${post.slug}`;
}

export function getCategoryPath(slug) {
  return !slug || slug === "all" ? "/blog" : `/blog/category/${slug}`;
}
