import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, CalendarDays, Clock, Search, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { getPublishedPosts } from "../lib/blogs.js";
import BlogContent, { htmlToText } from "../components/BlogContent.jsx";
import { PageTransition } from "../components/PageShell.jsx";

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
    if (!q) return posts;
    return posts.filter((p) => {
      const hay = `${htmlToText(p.title)} ${htmlToText(p.excerpt)}`.toLowerCase();
      return hay.includes(q);
    });
  }, [posts, query]);

  return (
    <PageTransition>
      {/* Dark editorial header */}
      <section className="relative overflow-hidden bg-ink pb-16 pt-32 text-white sm:pb-20 sm:pt-40">
        <div
          className="pointer-events-none absolute right-[-12%] top-1/2 aspect-square w-[min(70vw,560px)] -translate-y-1/2"
          aria-hidden="true"
        >
          {[100, 72, 46].map((s) => (
            <span
              key={s}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-accent/20"
              style={{ width: `${s}%`, height: `${s}%` }}
            />
          ))}
          <span className="absolute left-1/2 top-1/2 h-1/3 w-1/3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/20 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-[1400px] px-5 sm:px-8">
          <motion.p
            initial={{ opacity: 0, x: -14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-accent sm:text-sm"
          >
            <Sparkles size={14} aria-hidden="true" />
            Ideas &amp; Insights
          </motion.p>

          <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.05, ease: EASE }}
              className="max-w-3xl text-[clamp(2.5rem,6vw,4.75rem)] font-medium leading-[1.04] tracking-tighter"
            >
              The Inforag <span className="text-accent">Blog.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12, ease: EASE }}
              className="max-w-md text-base leading-relaxed text-white/70 sm:text-lg"
            >
              Practical perspectives on AI automation, digital marketing, and building products that convert.
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.18, ease: EASE }}
            className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-7"
          >
            <div className="relative w-full max-w-sm">
              <Search
                size={16}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/45"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search articles..."
                aria-label="Search blog articles"
                className="w-full rounded-full border border-white/15 bg-white/[0.05] py-2.5 pl-11 pr-4 text-sm text-white placeholder-white/45 backdrop-blur-sm transition-colors focus:border-accent focus:bg-white/[0.08] focus:outline-none"
              />
            </div>

            {!loading && !error && (
              <p className="text-xs font-bold uppercase tracking-widest text-white/50">
                {filtered.length} {filtered.length === 1 ? "Article" : "Articles"}
              </p>
            )}
          </motion.div>
        </div>
      </section>

      {/* Articles grid */}
      <section className="min-h-[60vh] bg-mist py-16 sm:py-24">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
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
              <p className="text-lg font-medium text-ink">No articles match “{query}”.</p>
              <button
                type="button"
                onClick={() => setQuery("")}
                className="mt-5 rounded-full border border-neutral-300 px-5 py-2 text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white"
              >
                Clear search
              </button>
            </div>
          )}

          {!loading && !error && filtered.length > 0 && (
            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((post, i) => (
                <motion.article
                  key={post.id}
                  initial={{ opacity: 0, y: 28, scale: 0.97 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: false, amount: "some" }}
                  transition={{ duration: 0.5, delay: (i % 3) * 0.07, ease: EASE }}
                  className="group relative flex flex-col overflow-hidden rounded-3xl border border-neutral-200/90 bg-white transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-neutral-300 hover:shadow-[0_24px_55px_rgba(10,10,10,0.08)]"
                >
                  <Link to={`/blog/${post.slug}`} className="flex h-full flex-col">
                    <div className="relative aspect-[16/10] overflow-hidden bg-ink">
                      <img
                        src={post.image_url}
                        alt={htmlToText(post.title)}
                        loading="lazy"
                        className="h-full w-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent"
                      />
                      <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-ink/80 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                          <Clock size={12} className="text-accent" aria-hidden="true" />
                          {estimateReadTime(post)}
                        </span>
                        <span className="rounded-full border border-white/15 bg-ink/70 px-2.5 py-0.5 text-[10px] font-bold tracking-widest text-white/80 backdrop-blur-md">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                      <div>
                        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accentDark">
                          <CalendarDays size={13} aria-hidden="true" />
                          {formatDate(post.created_at)}
                        </p>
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
              ))}
            </div>
          )}
        </div>
      </section>
    </PageTransition>
  );
}
