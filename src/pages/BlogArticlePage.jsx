import { useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { ArrowLeft, ArrowUpRight, CalendarDays, Check, Clock, Share2 } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { getPublishedPost } from "../lib/blogs.js";
import BlogContent, { htmlToText } from "../components/BlogContent.jsx";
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    getPublishedPost(slug)
      .then((item) => {
        if (active) setPost(item);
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
            <div className="relative mx-auto max-w-4xl px-5 sm:px-8">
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
                      <Share2 size={14} /> Share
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
                Inforag Insights
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.06, ease: EASE }}
                className="mt-4 text-[clamp(2rem,4.8vw,3.75rem)] font-medium leading-[1.08] tracking-tighter text-white"
              >
                {htmlToText(post.title)}
              </motion.h1>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.14, ease: EASE }}
                className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium uppercase tracking-wider text-white/60 sm:text-sm"
              >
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

          {/* Overlapping cover image + reading body */}
          <div className="mx-auto max-w-4xl px-5 pb-24 sm:px-8">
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

            <div className="mx-auto max-w-3xl">
              {post.excerpt && (
                <div className="mt-12 rounded-2xl border-l-4 border-accent bg-mist/70 p-6 sm:p-7">
                  <BlogContent
                    content={post.excerpt}
                    className="text-lg font-medium leading-relaxed text-ink/85 sm:text-xl"
                  />
                </div>
              )}

              <BlogContent
                content={post.content}
                className="mt-10 text-base leading-[1.9] text-neutral-700 sm:text-[17px]"
              />

              {/* Bottom editorial CTA */}
              <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-3xl bg-ink p-8 text-white sm:flex-row sm:items-center sm:p-10">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
                    Work with Inforag
                  </p>
                  <h2 className="mt-2 text-2xl font-medium tracking-tight">
                    Want to apply these ideas to your business?
                  </h2>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link
                    to="/contact"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:bg-white"
                  >
                    Start a project <ArrowUpRight size={14} strokeWidth={2.5} />
                  </Link>
                  <Link
                    to="/blog"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-white hover:bg-white/10"
                  >
                    More articles
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </article>
      )}
    </PageTransition>
  );
}
