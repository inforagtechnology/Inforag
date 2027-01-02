// Vercel Serverless Route: GET /api/sitemap
import { createClient } from "@supabase/supabase-js";

const STATIC_ROUTES = [
  { path: "/", priority: "1.0" },
  { path: "/company", priority: "0.8" },
  { path: "/services", priority: "0.9" },
  { path: "/services/ai-automation", priority: "0.9" },
  { path: "/services/digital-marketing", priority: "0.9" },
  { path: "/services/seo-content-marketing", priority: "0.9" },
  { path: "/services/branding-creative", priority: "0.8" },
  { path: "/services/ecommerce-growth", priority: "0.8" },
  { path: "/services/websites-landing-pages", priority: "0.9" },
  { path: "/works", priority: "0.8" },
  { path: "/blog", priority: "0.9" },
  { path: "/careers", priority: "0.7" },
  { path: "/contact", priority: "0.8" },
];

const BLOG_CATEGORIES = [
  "ai-automation",
  "digital-marketing",
  "local-seo",
  "seo",
  "social-media",
  "web-design-dev",
];

function escapeXml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function toDateStr(val) {
  if (!val) return "";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().split("T")[0];
}

export default async function handler(req, res) {
  const siteUrl = (process.env.PUBLIC_SITE_URL || "https://www.inforag.com").replace(/\/+$/, "");
  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

  const urls = STATIC_ROUTES.map((r) => ({
    loc: `${siteUrl}${r.path}`,
    lastmod: "",
    priority: r.priority,
  }));

  if (supabaseUrl && supabaseKey) {
    try {
      const client = createClient(supabaseUrl, supabaseKey);
      let { data: posts, error: postErr } = await client
        .from("blog_posts")
        .select("slug, category, updated_at, created_at")
        .eq("published", true);

      if (postErr) {
        const legacy = await client
          .from("blog_posts")
          .select("slug, created_at")
          .eq("published", true);
        posts = legacy.data || [];
      }

      const { data: pages } = await client
        .from("site_pages")
        .select("slug, is_custom, is_visible, updated_at")
        .eq("is_visible", true);

      (pages || []).forEach((p) => {
        if (p.is_custom && p.slug && !String(p.slug).startsWith("core-")) {
          urls.push({
            loc: `${siteUrl}/p/${p.slug}`,
            lastmod: toDateStr(p.updated_at),
            priority: "0.7",
          });
        }
      });

      const activeCategories = new Set();
      (posts || []).forEach((post) => {
        if (!post.slug) return;
        const cat = post.category || "ai-automation";
        if (BLOG_CATEGORIES.includes(cat)) activeCategories.add(cat);
        urls.push({
          loc: `${siteUrl}/blog/${cat}/${post.slug}`,
          lastmod: toDateStr(post.updated_at || post.created_at),
          priority: "0.8",
        });
      });

      activeCategories.forEach((cat) => {
        urls.push({
          loc: `${siteUrl}/blog/category/${cat}`,
          lastmod: "",
          priority: "0.7",
        });
      });
    } catch {
      // Fall back gracefully to static routes if DB query fails
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) =>
      `  <url>\n    <loc>${escapeXml(u.loc)}</loc>${
        u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ""
      }\n    <priority>${u.priority}</priority>\n  </url>`
  )
  .join("\n")}
</urlset>`;

  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
  return res.status(200).send(xml);
}
