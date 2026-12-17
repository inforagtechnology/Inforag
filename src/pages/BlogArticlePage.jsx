import { useEffect, useMemo, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { ArrowLeft, ArrowUpRight, CalendarDays, Check, Clock, ListOrdered, Share2, Sparkles, UserCheck } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { getPublishedPost, getPublishedPosts } from "../lib/blogs.js";
import BlogContent, { extractHeadings, htmlToText } from "../components/BlogContent.jsx";
import { PageTransition } from "../components/PageShell.jsx";

const EASE = [0.22, 1, 0.36, 1];

function estimateReadTime(post) {
  const text = `${htmlToText(post.title)} ${htmlToText(post.excerpt)} ${htmlToText(post.content || "")}`;
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 180))} min read`;
}

export default function BlogArticlePage() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [activeId, setActiveId] = useState("");

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    Promise.all([getPublishedPost(slug), getPublishedPosts().catch(() => [])])
      .then(([item, all]) => {
        if (!active) return;
        setPost(item);
        if (item && Array.isArray(all)) {
          setRelated(all.filter((p) => p.slug !== slug).slice(0, 3));
        }
      })
      .catch((cause) => {
        if (active) setError(cause.message || "Unable to load this article.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const headings = useMemo(() => (post ? extractHeadings(post.content) : []), [post]);

  useEffect(() => {
    if (!headings.length) return undefined;
    setActiveId(headings[0].id);

    const els = headings.map((h) => document.getElementById(h.id)).filter(Boolean);
    if (!els.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible) setActiveId(visible.target.id);
      },
      { rootMargin: "-22% 0px -65% 0px", threshold: 0.1 }
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [headings]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <PageTransition>
      {/* Reading progress bar */}
      {post && (
        <motion.div
          aria-hidden="true"
          style={{ scaleX }}
          className="fixed inset-x-0 top-16 z-40 h-0.5 origin-left bg-accent sm:top-[72px]"
        />
      )}

      {loading && (
        <section className="min-h-screen bg-ink pb-24 pt-36 text-white sm:pt-44" role="status">
          <div className="mx-auto max-w-4xl px-5 sm:px-8">
            <div className="h-4 w-28 animate-pulse rounded bg-white/15" />
            <div className="mt-8 h-12 w-full animate-pulse rounded-xl bg-white/15" />
            <div className="mt-3 h-12 w-2/3 animate-pulse rounded-xl bg-white/10" />
            <div className="mt-10 aspect-[16/9] animate-pulse rounded-3xl bg-white/10" />
          </div>
        </section>
      )}

      {!loading && error && (
        <section className="min-h-screen bg-paper pb-24 pt-36 sm:pt-44">
          <div className="mx-auto max-w-3xl px-5 sm:px-8">
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink/60 transition hover:text-accentDark"
            >
              <ArrowLeft size={15} aria-hidden="true" /> All articles
            </Link>
            <p className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-red-800" role="alert">
              {error}
            </p>
          </div>
        </section>
      )}

      {!loading && !error && !post && (
        <section className="min-h-screen bg-paper pb-24 pt-36 sm:pt-44">
          <div className="mx-auto max-w-3xl px-5 sm:px-8">
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink/60 transition hover:text-accentDark"
            >
              <ArrowLeft size={15} aria-hidden="true" /> All articles
            </Link>
            <h1 className="mt-8 text-4xl font-medium tracking-tight text-ink">Article not found</h1>
            <p className="mt-3 text-neutral-600">This article may have been removed or is not published.</p>
          </div>
        </section>
      )}

      {!loading && !error && post && (
        <article className="bg-paper">
          {/* Dark editorial hero */}
          <header className="relative overflow-hidden bg-ink pb-32 pt-28 text-white sm:pb-40 sm:pt-36">
            <div
              className="pointer-events-none absolute -right-24 top-10 h-96 w-96 rounded-full bg-accent/15 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative mx-auto max-w-5xl px-5 sm:px-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <Link
                  to="/blog"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white/80 transition-colors hover:border-accent hover:text-white"
                >
                  <ArrowLeft size={14} aria-hidden="true" /> All articles
                </Link>

                <button
                  type="button"
                  onClick={copyLink}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white/80 transition-colors hover:border-accent hover:text-white"
                >
                  {copied ? (
                    <>
                      <Check size={14} className="text-accent" /> Link copied
                    </>
                  ) : (
                    <>
                      <Share2 size={14} /> Share article
                    </>
                  )}
                </button>
              </div>

              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE }}
                className="mt-10 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-accent"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                Inforag Editorial Guide
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.06, ease: EASE }}
                className="mt-4 max-w-4xl text-[clamp(2rem,4.8vw,3.85rem)] font-medium leading-[1.08] tracking-tighter text-white"
              >
                {htmlToText(post.title)}
              </motion.h1>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.14, ease: EASE }}
                className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs font-medium uppercase tracking-wider text-white/65 sm:text-sm"
              >
                <span className="inline-flex items-center gap-2">
                  <UserCheck size={15} className="text-accent" aria-hidden="true" />
                  Inforag Editorial Team
                </span>
                <span className="h-1 w-1 rounded-full bg-white/30" aria-hidden="true" />
                <span className="inline-flex items-center gap-2">
                  <CalendarDays size={15} className="text-accent" aria-hidden="true" />
                  {new Intl.DateTimeFormat("en", { dateStyle: "long" }).format(new Date(post.created_at))}
                </span>
                <span className="h-1 w-1 rounded-full bg-white/30" aria-hidden="true" />
                <span className="inline-flex items-center gap-2">
                  <Clock size={15} className="text-accent" aria-hidden="true" />
                  {estimateReadTime(post)}
                </span>
              </motion.div>
            </div>
          </header>

          {/* Overlapping cover image + 2-col editorial body */}
          <div className="mx-auto max-w-5xl px-5 pb-24 sm:px-8">
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.18, ease: EASE }}
              className="-mt-20 overflow-hidden rounded-3xl border border-black/10 bg-ink shadow-[0_30px_70px_rgba(10,10,10,0.2)] sm:-mt-28"
            >
              <img
                src={post.image_url}
                alt={htmlToText(post.title)}
                className="aspect-[16/9] max-h-[540px] w-full object-cover object-center"
              />
            </motion.div>

            <div className={`mt-12 ${headings.length > 0 ? "grid gap-12 lg:grid-cols-[260px_1fr] lg:items-start" : ""}`}>
              {/* Sticky Table of Contents & Quick CTA Sidebar */}
              {headings.length > 0 && (
                <aside className="lg:sticky lg:top-28">
                  <div className="rounded-3xl border border-neutral-200 bg-mist/70 p-6">
                    <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-ink">
                      <ListOrdered size={15} className="text-accentDark" aria-hidden="true" />
                      Table of Contents
                    </p>
                    <nav aria-label="Table of contents" className="mt-4 space-y-1">
                      {headings.map((h) => {
                        const active = activeId === h.id;
                        return (
                          <a
                            key={h.id}
                            href={`#${h.id}`}
                            className={`block rounded-xl px-3 py-2 text-xs leading-snug transition-all ${
                              h.level === 3 ? "pl-6" : ""
                            } ${
                              active
                                ? "bg-ink font-semibold text-white shadow-sm"
                                : "text-neutral-600 hover:bg-white hover:text-ink"
                            }`}
                          >
                            {h.text}
                          </a>
                        );
                      })}
                    </nav>
                  </div>

                  <div className="mt-5 hidden rounded-3xl bg-ink p-6 text-white lg:block">
                    <p className="text-[11px] font-bold uppercase tracking-widest text-accent">
                      Need Expert Help?
                    </p>
                    <p className="mt-2 text-base font-medium leading-snug">
                      Turn insights into measurable business growth.
                    </p>
                    <Link
                      to="/contact"
                      className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:bg-white"
                    >
                      Book a call <ArrowUpRight size={14} strokeWidth={2.5} />
                    </Link>
                  </div>
                </aside>
              )}

              {/* Main editorial content */}
              <div className={headings.length > 0 ? "min-w-0" : "mx-auto max-w-3xl"}>
                {post.excerpt && (
                  <div className="rounded-3xl border border-accent/25 bg-gradient-to-br from-mist to-white p-6 shadow-sm sm:p-8">
                    <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-accentDark">
                      <Sparkles size={14} aria-hidden="true" />
                      Key Takeaway
                    </p>
                    <BlogContent
                      content={post.excerpt}
                      className="mt-3 text-lg font-medium leading-relaxed text-ink/90 sm:text-xl"
                    />
                  </div>
                )}

                <div className="mt-8">
                  <BlogContent content={post.content} rich />
                </div>

                {/* Author / Editorial Card */}
                <div className="mt-14 flex flex-col gap-4 rounded-3xl border border-neutral-200 bg-mist/60 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-accentDark">
                      Published by
                    </p>
                    <p className="mt-1 text-lg font-semibold text-ink">Inforag Technology</p>
                    <p className="mt-1 max-w-md text-sm text-neutral-600">
                      AI automation, digital marketing, SEO, and high-converting websites from one accountable team.
                    </p>
                  </div>
                  <Link
                    to="/contact"
                    className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full bg-ink px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-accent hover:text-ink"
                  >
                    Work with us <ArrowUpRight size={14} strokeWidth={2.5} />
                  </Link>
                </div>
              </div>
            </div>

            {/* More articles */}
            {related.length > 0 && (
              <section className="mt-20 border-t border-neutral-200 pt-14" aria-label="More articles">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-2xl font-medium tracking-tight text-ink sm:text-3xl">
                    Continue reading
                  </h2>
                  <Link
                    to="/blog"
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:text-accentDark"
                  >
                    View all <ArrowUpRight size={14} />
                  </Link>
                </div>

                <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {related.map((item) => (
                    <Link
                      key={item.id}
                      to={`/blog/${item.slug}`}
                      className="group overflow-hidden rounded-3xl border border-neutral-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                    >
                      <div className="aspect-[16/10] overflow-hidden bg-ink">
                        <img
                          src={item.image_url}
                          alt={htmlToText(item.title)}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="p-5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-accentDark">
                          {new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(item.created_at))}
                        </p>
                        <h3 className="mt-2 line-clamp-2 text-lg font-medium leading-snug text-ink transition-colors group-hover:text-accentDark">
                          {htmlToText(item.title)}
                        </h3>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>
        </article>
      )}
    </PageTransition>
  );
}
