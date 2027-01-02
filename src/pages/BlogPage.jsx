import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, CalendarDays, Clock, Search, Sparkles } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { getPublishedPosts } from "../lib/blogs.js";
import {
  BLOG_CATEGORIES,
  getArticlePath,
  getCategoryBySlug,
  getCategoryPath,
  getPostCategory,
} from "../lib/blogCategories.js";
import BlogContent, { htmlToText } from "../components/BlogContent.jsx";
import { PageTransition } from "../components/PageShell.jsx";
import { usePageContent } from "../lib/usePageContent.js";

const EASE = [0.22, 1, 0.36, 1];

function formatDate(value) {
  return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(value));
}

function estimateReadTime(post) {
  const text = `${htmlToText(post.title)} ${htmlToText(post.excerpt)} ${htmlToText(post.content || "")}`;
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 180))} min read`;
}

export default function BlogPage() {
  const { category: categoryParam } = useParams();
  const activeCategory = getCategoryBySlug(categoryParam || "all");
  const liveHeader = usePageContent("/blog", {
    label: "Ideas & Insights",
    title: "The Inforag",
    accent: "Blog.",
    subtitle: "Practical playbooks on AI automation, digital marketing, SEO, and building products that convert.",
  });
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    getPublishedPosts()
      .then((items) => {
        if (active) setPosts(items);
      })
      .catch((cause) => {
        if (active) setError(cause.message || "Unable to load blog posts.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      if (activeCategory.slug !== "all" && getPostCategory(p).slug !== activeCategory.slug) {
        return false;
      }
      if (!q) return true;
      const hay = `${htmlToText(p.title)} ${htmlToText(p.excerpt)} ${getPostCategory(p).label}`.toLowerCase();
      return hay.includes(q);
    });
  }, [posts, query, activeCategory.slug]);

  return (
    <PageTransition>
      {/* Compact light editorial header so cards appear immediately */}
      <section className="border-b border-neutral-200 bg-paper pb-10 pt-28 sm:pb-12 sm:pt-32">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <motion.p
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.45, ease: EASE }}
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-accentDark"
              >
                <Sparkles size={13} aria-hidden="true" />
                {liveHeader.label}
              </motion.p>
              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.05, ease: EASE }}
                className="mt-2.5 text-[clamp(2.2rem,4.5vw,3.75rem)] font-medium leading-[1.06] tracking-tighter text-ink"
              >
                {liveHeader.title} <span className="text-accent">{liveHeader.accent}</span>
              </motion.h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-neutral-600 sm:text-base">
                {liveHeader.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative w-full sm:w-72">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search articles..."
                  aria-label="Search blog articles"
                  className="w-full rounded-full border border-neutral-300 bg-mist/60 py-2.5 pl-10 pr-4 text-sm text-ink placeholder-neutral-400 transition-colors focus:border-accent focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category filter bar & 3-column articles grid */}
      <section className="min-h-[60vh] bg-mist py-10 sm:py-14">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
          <nav
            aria-label="Blog categories"
            className="mb-10 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3"
          >
            {BLOG_CATEGORIES.map((cat) => {
              const isActive = activeCategory.slug === cat.slug;
              return (
                <Link
                  key={cat.slug}
                  to={getCategoryPath(cat.slug)}
                  aria-current={isActive ? "page" : undefined}
                  className={`rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-200 sm:px-5 sm:py-2.5 sm:text-sm ${
                    isActive
                      ? "border-accent bg-accent text-ink shadow-sm shadow-accent/25"
                      : "border-neutral-200 bg-white text-neutral-700 hover:border-accent/50 hover:text-ink"
                  }`}
                >
                  {cat.label}
                </Link>
              );
            })}
          </nav>
          {loading && (
            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading articles">
              {[0, 1, 2].map((n) => (
                <div
                  key={n}
                  className="overflow-hidden rounded-3xl border border-neutral-200 bg-white p-4"
                >
                  <div className="aspect-[16/10] animate-pulse rounded-2xl bg-neutral-200" />
                  <div className="space-y-3 p-3 pt-5">
                    <div className="h-3 w-28 animate-pulse rounded bg-neutral-200" />
                    <div className="h-6 w-full animate-pulse rounded bg-neutral-200" />
                    <div className="h-6 w-3/4 animate-pulse rounded bg-neutral-200" />
                    <div className="h-4 w-5/6 animate-pulse rounded bg-neutral-100" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && error && (
            <p className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-800" role="alert">
              {error}
            </p>
          )}

          {!loading && !error && posts.length === 0 && (
            <div className="rounded-3xl border border-neutral-200 bg-white p-12 text-center">
              <p className="text-lg font-medium text-ink">No articles published yet.</p>
              <p className="mt-2 text-sm text-neutral-500">Please check back soon for new insights.</p>
            </div>
          )}

          {!loading && !error && posts.length > 0 && filtered.length === 0 && (
            <div className="rounded-3xl border border-neutral-200 bg-white p-12 text-center">
              <p className="text-lg font-medium text-ink">
                {query
                  ? `No articles match “${query}”${activeCategory.slug !== "all" ? ` in ${activeCategory.label}` : ""}.`
                  : `No articles published in ${activeCategory.label} yet.`}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="rounded-full border border-neutral-300 px-5 py-2 text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white"
                  >
                    Clear search
                  </button>
                )}
                {activeCategory.slug !== "all" && (
                  <Link
                    to="/blog"
                    className="rounded-full bg-accent px-5 py-2 text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:bg-accentDark hover:text-white"
                  >
                    View all articles
                  </Link>
                )}
              </div>
            </div>
          )}

          {!loading && !error && filtered.length > 0 && (
            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((post, i) => {
                const postCategory = getPostCategory(post);
                return (
                <motion.article
                  key={post.id}
                  initial={{ opacity: 0, y: 24, scale: 0.98 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: false, amount: "some" }}
                  transition={{ duration: 0.48, delay: (i % 3) * 0.07, ease: EASE }}
                  className="group relative flex flex-col overflow-hidden rounded-3xl border border-neutral-200/90 bg-white transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-neutral-300 hover:shadow-[0_24px_55px_rgba(10,10,10,0.08)]"
                >
                  <Link to={getArticlePath(post)} className="flex h-full flex-col">
                    <div className="relative aspect-[16/10] overflow-hidden bg-ink">
                      <img
                        src={post.image_url}
                        alt={post.cover_alt || htmlToText(post.title)}
                        loading="lazy"
                        className="h-full w-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/65 via-transparent to-transparent"
                      />
                      <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-start gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-ink/80 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                          <Clock size={12} className="text-accent" aria-hidden="true" />
                          {estimateReadTime(post)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="rounded-full bg-accent/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-accentDark">
                            {postCategory.label}
                          </span>
                          <span className="flex items-center gap-1.5 text-xs font-medium text-neutral-500">
                            <CalendarDays size={13} aria-hidden="true" />
                            {formatDate(post.created_at)}
                          </span>
                        </div>
                        <h2 className="mt-3 line-clamp-2 text-xl font-medium leading-snug tracking-tight text-ink transition-colors duration-300 group-hover:text-accentDark sm:text-2xl">
                          {htmlToText(post.title)}
                        </h2>
                        <BlogContent
                          content={post.excerpt}
                          className="mt-3 line-clamp-3 text-sm leading-relaxed text-neutral-600"
                        />
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-neutral-100 pt-4">
                        <span className="text-xs font-bold uppercase tracking-wider text-ink transition-colors group-hover:text-accentDark">
                          Read article
                        </span>
                        <span className="grid h-8 w-8 place-items-center rounded-full border border-neutral-200 bg-mist text-ink transition-all duration-300 group-hover:scale-110 group-hover:border-accent group-hover:bg-accent group-hover:text-ink">
                          <ArrowUpRight
                            size={14}
                            className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </span>
                      </div>
                    </div>
                  </Link>

                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-accent transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                  />
                </motion.article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </PageTransition>
  );
}
