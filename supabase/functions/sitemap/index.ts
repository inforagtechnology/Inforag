import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SITE_URL = (Deno.env.get("PUBLIC_SITE_URL") || "https://inforag.com").replace(/\/+$/, "");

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

function escapeXml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

Deno.serve(async () => {
  const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") || "";
  const client = createClient(supabaseUrl, anonKey);

  const [{ data: posts }, { data: pages }] = await Promise.all([
    client.from("blog_posts").select("slug, category, updated_at, created_at").eq("published", true).order("created_at", { ascending: false }),
    client.from("site_pages").select("slug, is_custom, is_visible, updated_at").eq("is_visible", true),
  ]);

  const urls = STATIC_ROUTES.map((route) => ({
    loc: `${SITE_URL}${route}`,
    lastmod: new Date().toISOString().split("T")[0],
    priority: route === "/" ? "1.0" : "0.8",
  }));

  (pages || []).forEach((p) => {
    if (p.is_custom) {
      urls.push({
        loc: `${SITE_URL}/p/${p.slug}`,
        lastmod: String(p.updated_at || new Date().toISOString()).split("T")[0],
        priority: "0.7",
      });
    }
  });

  (posts || []).forEach((post) => {
    const cat = post.category || "ai-automation";
    urls.push({
      loc: `${SITE_URL}/blog/${cat}/${post.slug}`,
      lastmod: String(post.updated_at || post.created_at || new Date().toISOString()).split("T")[0],
      priority: "0.8",
    });
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
});
