import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SITE_URL = (Deno.env.get("PUBLIC_SITE_URL") || "https://www.inforag.com").replace(/\/+$/, "");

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

function escapeXml(value: string) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function toDateStr(val: unknown) {
  if (!val) return "";
  const d = new Date(String(val));
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().split("T")[0];
}

Deno.serve(async () => {
  const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") || "";
  const client = createClient(supabaseUrl, anonKey);

  const [{ data: posts }, { data: pages }] = await Promise.all([
    client
      .from("blog_posts")
      .select("slug, category, updated_at, created_at")
      .eq("published", true)
      .order("created_at", { ascending: false }),
    client
      .from("site_pages")
      .select("slug, is_custom, is_visible, updated_at")
      .eq("is_visible", true),
  ]);

  const urls = STATIC_ROUTES.map((r) => ({
    loc: `${SITE_URL}${r.path}`,
    lastmod: "",
    priority: r.priority,
  }));

  (pages || []).forEach((p) => {
    if (p.is_custom && p.slug && !String(p.slug).startsWith("core-")) {
      urls.push({
        loc: `${SITE_URL}/p/${p.slug}`,
        lastmod: toDateStr(p.updated_at),
        priority: "0.7",
      });
    }
  });

  const activeCategories = new Set<string>();
  (posts || []).forEach((post) => {
    if (!post.slug) return;
    const cat = post.category || "ai-automation";
    if (BLOG_CATEGORIES.includes(cat)) activeCategories.add(cat);
    urls.push({
      loc: `${SITE_URL}/blog/${cat}/${post.slug}`,
      lastmod: toDateStr(post.updated_at || post.created_at),
      priority: "0.8",
    });
  });

  activeCategories.forEach((cat) => {
    urls.push({
      loc: `${SITE_URL}/blog/category/${cat}`,
      lastmod: "",
      priority: "0.7",
    });
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>${u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ""}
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
