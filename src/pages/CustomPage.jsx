import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import { supabase } from "../lib/supabase.js";
import BlogContent from "../components/BlogContent.jsx";
import { PageTransition } from "../components/PageShell.jsx";
import { track404 } from "../lib/tracker.js";
import { applyRouteSeo } from "../lib/routeSeo.js";

export default function CustomPage() {
  const { slug } = useParams();
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    if (!supabase || !slug) {
      setLoading(false);
      return undefined;
    }
    supabase
      .from("site_pages")
      .select("title, slug, content, meta_title, meta_description, is_visible")
      .eq("slug", slug)
      .eq("is_visible", true)
      .maybeSingle()
      .then(({ data }) => {
        if (!active) return;
        setPage(data || null);
        if (!data) {
          track404(`/p/${slug}`);
          document.title = "Page Not Found | Inforag Technology";
          let robots = document.head.querySelector('meta[name="robots"]');
          if (!robots) {
            robots = document.createElement("meta");
            robots.setAttribute("name", "robots");
            document.head.appendChild(robots);
          }
          robots.setAttribute("content", "noindex, nofollow");
        } else {
          const title = data.meta_title || `${data.title} | Inforag Technology`;
          const desc = data.meta_description || "";
          const canonicalUrl = `https://www.inforag.com/p/${data.slug}`;
          document.title = title;
          const setMeta = (sel, attr, val, content) => {
            let el = document.head.querySelector(sel);
            if (!el) {
              el = document.createElement("meta");
              el.setAttribute(attr, val);
              document.head.appendChild(el);
            }
            el.setAttribute("content", content);
          };
          setMeta('meta[name="robots"]', "name", "robots", "index, follow");
          setMeta('meta[property="og:type"]', "property", "og:type", "website");
          setMeta('meta[property="og:title"]', "property", "og:title", title);
          setMeta('meta[property="og:url"]', "property", "og:url", canonicalUrl);
          setMeta('meta[name="twitter:title"]', "name", "twitter:title", title);
          if (desc) {
            setMeta('meta[name="description"]', "name", "description", desc);
            setMeta('meta[property="og:description"]', "property", "og:description", desc);
            setMeta('meta[name="twitter:description"]', "name", "twitter:description", desc);
          }
          let canonical = document.head.querySelector('link[rel="canonical"]');
          if (!canonical) {
            canonical = document.createElement("link");
            canonical.setAttribute("rel", "canonical");
            document.head.appendChild(canonical);
          }
          canonical.setAttribute("href", canonicalUrl);
        }
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
      applyRouteSeo(window.location.pathname);
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-paper">
        <Loader2 size={24} className="animate-spin text-accent" />
      </div>
    );
  }

  if (!page) {
    return (
      <PageTransition>
        <section className="mx-auto max-w-3xl px-5 py-36 text-center">
          <h1 className="text-3xl font-medium text-ink">Page not found</h1>
          <p className="mt-3 text-sm text-neutral-600">This page may have been hidden or removed.</p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-accent hover:text-ink"
          >
            <ArrowLeft size={14} /> Back to Home
          </Link>
        </section>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <article className="min-h-[70vh] bg-paper pb-24 pt-28 sm:pt-36">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <h1 className="text-[clamp(2.2rem,5vw,3.75rem)] font-medium leading-[1.08] tracking-tight text-ink">
            {page.title}
          </h1>
          <div className="mt-10">
            <BlogContent content={page.content?.body || ""} rich />
          </div>
        </div>
      </article>
    </PageTransition>
  );
}
