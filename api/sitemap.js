// Vercel Serverless Route: GET /api/sitemap
import { createClient } from "@supabase/supabase-js";

const STATIC_ROUTES = [
  "/",
  "/company",
  "/services",
  "/services/ai-automation",
  "/services/digital-marketing",
  "/services/seo-content-marketing",
  "/services/branding-creative",
  "/services/ecommerce-growth",
  "/services/websites-landing-pages",
  "/works",
  "/blog",
  "/careers",
  "/contact",
];

function escapeXml(value) {
  return String(value || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export default async function handler(req, res) {
  const siteUrl = (process.env.PUBLIC_SITE_URL || `https://${req.headers.host || "inforag.com"}`).replace(/\/+$/, "");
  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

  const urls = STATIC_ROUTES.map((route) => ({
    loc: `${siteUrl}${route}`,
    lastmod: new Date().toISOString().split("T")[0],
    priority: route === "/" ? "1.0" : "0.8",
  }));

  if (supabaseUrl && supabaseKey) {
    const client = createClient(supabaseUrl, supabaseKey);
    const [{ data: posts }, { data: pages }] = await Promise.all([
      client.from("blog_posts").select("slug, category, updated_at, created_at").eq("published", true),
      client.from("site_pages").select("slug, is_custom, is_visible, updated_at").eq("is_visible", true),
    ]);

    (pages || []).forEach((p) => {
      if (p.is_custom) {
        urls.push({ loc: `${siteUrl}/p/${p.slug}`, lastmod: String(p.updated_at || new Date().toISOString()).split("T")[0], priority: "0.7" });
      }
    });

    (posts || []).forEach((post) => {
      urls.push({
        loc: `${siteUrl}/blog/${post.category || "ai-automation"}/${post.slug}`,
        lastmod: String(post.updated_at || post.created_at || new Date().toISOString()).split("T")[0],
        priority: "0.8",
      });
    });
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url>\n    <loc>${escapeXml(u.loc)}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <priority>${u.priority}</priority>\n  </url>`).join("\n")}
</urlset>`;

  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
  return res.status(200).send(xml);
}
