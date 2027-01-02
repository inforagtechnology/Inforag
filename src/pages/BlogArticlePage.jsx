import { useEffect, useMemo, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Check,
  Clock,
  FileText,
  Layers,
  ListOrdered,
  Mail,
  Phone,
  Share2,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { COMPANY, SERVICES, SERVICE_ROUTES } from "../data.js";
import { getPublishedPost, getPublishedPosts } from "../lib/blogs.js";
import { getArticlePath, getCategoryPath, getPostCategory } from "../lib/blogCategories.js";
import BlogContent, { extractHeadings, htmlToText } from "../components/BlogContent.jsx";
import { PageTransition } from "../components/PageShell.jsx";
import { track404 } from "../lib/tracker.js";

const EASE = [0.22, 1, 0.36, 1];

function getArticleStats(post) {
  const text = `${htmlToText(post.title)} ${htmlToText(post.excerpt)} ${htmlToText(post.content || "")}`;
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 180));
  return { words, readTime: `${minutes} min read` };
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
        if (!item) {
          track404(window.location.pathname);
        }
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
  const stats = useMemo(() => {
    if (!post) return { words: 0, readTime: "1 min read" };
    const base = getArticleStats(post);
    return post.reading_time_override ? { ...base, readTime: post.reading_time_override } : base;
  }, [post]);
  const postCategory = useMemo(() => (post ? getPostCategory(post) : null), [post]);

  // Apply dynamic SEO meta tags + OG/Twitter + Article, Breadcrumb & FAQ JSON-LD schema
  useEffect(() => {
    if (!post) return undefined;
    const prevTitle = document.title;
    const titleText = htmlToText(post.title);
    const metaTitle = post.meta_title || `${titleText} | Inforag Technology`;
    const metaDesc = post.meta_description || htmlToText(post.excerpt).slice(0, 160);
    const catSlug = postCategory?.slug || post.category || "ai-automation";
    const catLabel = postCategory?.label || catSlug;
    const canonicalUrl =
      post.canonical_url || `https://www.inforag.com/blog/${catSlug}/${post.slug}`;
    const coverImg = post.image_url || "https://www.inforag.com/logo.png";

    document.title = metaTitle;

    const setMeta = (selector, attrName, attrVal, content) => {
      let el = document.querySelector(selector);
      const created = !el;
      const prev = el?.getAttribute("content") || "";
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attrName, attrVal);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
      return { el, created, prev };
    };

    const metaChanges = [
      metaDesc ? setMeta('meta[name="description"]', "name", "description", metaDesc) : null,
      setMeta('meta[property="og:type"]', "property", "og:type", "article"),
      setMeta('meta[property="og:title"]', "property", "og:title", metaTitle),
      metaDesc ? setMeta('meta[property="og:description"]', "property", "og:description", metaDesc) : null,
      setMeta('meta[property="og:url"]', "property", "og:url", canonicalUrl),
      setMeta('meta[property="og:image"]', "property", "og:image", coverImg),
      setMeta('meta[name="twitter:title"]', "name", "twitter:title", metaTitle),
      metaDesc ? setMeta('meta[name="twitter:description"]', "name", "twitter:description", metaDesc) : null,
      setMeta('meta[name="twitter:image"]', "name", "twitter:image", coverImg),
      post.published_at || post.created_at
        ? setMeta(
            'meta[property="article:published_time"]',
            "property",
            "article:published_time",
            post.published_at || post.created_at
          )
        : null,
    ].filter(Boolean);

    let canonicalTag = document.querySelector('link[rel="canonical"]');
    const createdCanonical = !canonicalTag;
    const prevCanonical = canonicalTag?.getAttribute("href") || "";
    if (!canonicalTag) {
      canonicalTag = document.createElement("link");
      canonicalTag.setAttribute("rel", "canonical");
      document.head.appendChild(canonicalTag);
    }
    canonicalTag.setAttribute("href", canonicalUrl);

    const graph = [
      {
        "@type": "Article",
        headline: titleText,
        description: metaDesc,
        image: coverImg,
        datePublished: post.published_at || post.created_at,
        dateModified: post.updated_at || post.published_at || post.created_at,
        author: { "@type": "Organization", name: post.author || "Inforag Editorial Team" },
        publisher: {
          "@type": "Organization",
          name: "Inforag Technology",
          logo: { "@type": "ImageObject", url: "https://www.inforag.com/logo.png" },
        },
        mainEntityOfPage: canonicalUrl,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://www.inforag.com/" },
          { "@type": "ListItem", position: 2, name: "Blog", item: "https://www.inforag.com/blog" },
          { "@type": "ListItem", position: 3, name: catLabel, item: `https://www.inforag.com/blog/category/${catSlug}` },
          { "@type": "ListItem", position: 4, name: titleText, item: canonicalUrl },
        ],
      },
    ];

    if (post.schema_json && Object.keys(post.schema_json).length > 0) {
      graph.push(post.schema_json);
    } else if (Array.isArray(post.faqs) && post.faqs.some((f) => f?.question && f?.answer)) {
      graph.push({
        "@type": "FAQPage",
        mainEntity: post.faqs
          .filter((f) => f?.question && f?.answer)
          .map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
      });
    }

    const scriptEl = document.createElement("script");
    scriptEl.type = "application/ld+json";
    scriptEl.setAttribute("data-schema", "article");
    scriptEl.textContent = JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
    document.head.appendChild(scriptEl);

    return () => {
      document.title = prevTitle;
      metaChanges.forEach(({ el, created, prev }) => {
        if (created) el.remove();
        else el.setAttribute("content", prev);
      });
      if (createdCanonical && canonicalTag) canonicalTag.remove();
      else if (canonicalTag && prevCanonical) canonicalTag.setAttribute("href", prevCanonical);
      scriptEl.remove();
    };
  }, [post, postCategory]);

  // Mark missing blog article routes as noindex so Google never soft-404 indexes them
  useEffect(() => {
    if (loading || error || post) return undefined;
    const prevTitle = document.title;
    document.title = "Article Not Found | Inforag Technology";
    let robots = document.head.querySelector('meta[name="robots"]');
    const created = !robots;
    const prev = robots?.getAttribute("content") || "";
    if (!robots) {
      robots = document.createElement("meta");
      robots.setAttribute("name", "robots");
      document.head.appendChild(robots);
    }
    robots.setAttribute("content", "noindex, nofollow");
    return () => {
      document.title = prevTitle;
      if (created) robots.remove();
      else if (prev) robots.setAttribute("content", prev);
    };
  }, [loading, error, post]);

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
        <section className="min-h-screen bg-paper pb-24 pt-28 sm:pt-32" role="status">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
            <div className="h-4 w-28 animate-pulse rounded bg-neutral-200" />
            <div className="mt-6 h-12 w-3/4 animate-pulse rounded-xl bg-neutral-200" />
            <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_320px]">
              <div className="aspect-[16/9] animate-pulse rounded-3xl bg-neutral-200" />
              <div className="h-80 animate-pulse rounded-3xl bg-neutral-100" />
            </div>
          </div>
        </section>
      )}

      {!loading && error && (
        <section className="min-h-screen bg-paper pb-24 pt-32 sm:pt-36">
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
        <section className="min-h-screen bg-paper pb-24 pt-32 sm:pt-36">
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
        <article className="bg-paper pb-24 pt-24 sm:pt-28">
          {/* Clean light editorial header — no oversized dark gap */}
          <header className="border-b border-neutral-200 bg-paper pb-8 pt-4 sm:pb-10">
            <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <Link
                  to="/blog"
                  className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-mist/70 px-4 py-2 text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white"
                >
                  <ArrowLeft size={14} aria-hidden="true" /> All articles
                </Link>

                <button
                  type="button"
                  onClick={copyLink}
                  className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-mist/70 px-4 py-2 text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:border-accent hover:bg-accent"
                >
                  {copied ? (
                    <>
                      <Check size={14} className="text-ink" /> Link copied
                    </>
                  ) : (
                    <>
                      <Share2 size={14} /> Share article
                    </>
                  )}
                </button>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE }}
                className="mt-7 flex flex-wrap items-center gap-3"
              >
                {postCategory && (
                  <Link
                    to={getCategoryPath(postCategory.slug)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-accentDark transition-colors hover:bg-accent hover:text-ink"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-accentDark" aria-hidden="true" />
                    {postCategory.label}
                  </Link>
                )}
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-neutral-500">
                  Inforag Editorial Guide
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.05, ease: EASE }}
                className="mt-3 max-w-4xl text-[clamp(2rem,4.4vw,3.5rem)] font-medium leading-[1.08] tracking-tighter text-ink"
              >
                {htmlToText(post.title)}
              </motion.h1>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.12, ease: EASE }}
                className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold uppercase tracking-wider text-neutral-500"
              >
                <span className="inline-flex items-center gap-2 text-ink">
                  <UserCheck size={15} className="text-accentDark" aria-hidden="true" />
                  Inforag Editorial Team
                </span>
                <span className="h-1 w-1 rounded-full bg-neutral-300" aria-hidden="true" />
                <span className="inline-flex items-center gap-2">
                  <CalendarDays size={15} className="text-accentDark" aria-hidden="true" />
                  {new Intl.DateTimeFormat("en", { dateStyle: "long" }).format(new Date(post.created_at))}
                </span>
                <span className="h-1 w-1 rounded-full bg-neutral-300" aria-hidden="true" />
                <span className="inline-flex items-center gap-2">
                  <Clock size={15} className="text-accentDark" aria-hidden="true" />
                  {stats.readTime}
                </span>
              </motion.div>
            </div>
          </header>

          {/* 2-Column Editorial Layout: Main Article + Right Sticky Sidebar */}
          <div className="mx-auto mt-10 max-w-[1320px] px-5 sm:px-8">
            <div className="grid gap-10 lg:grid-cols-[1fr_320px] lg:items-start lg:gap-12">
              {/* Main Reading Column */}
              <div className="min-w-0">
                <motion.div
                  initial={{ opacity: 0, y: 20, scale: 0.99 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.55, delay: 0.1, ease: EASE }}
                  className="overflow-hidden rounded-3xl border border-neutral-200 bg-ink shadow-[0_20px_50px_rgba(10,10,10,0.08)]"
                >
                  <img
                    src={post.image_url}
                    alt={htmlToText(post.title)}
                    className="max-h-[500px] w-full object-cover object-center"
                  />
                </motion.div>

                {/* Key Takeaways / Executive Summary */}
                {post.excerpt && (
                  <div className="mt-8 rounded-3xl border border-accent/30 bg-mist/70 p-6 sm:p-7">
                    <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-accentDark">
                      <Sparkles size={14} aria-hidden="true" />
                      Quick Summary &amp; Key Takeaway
                    </p>
                    <BlogContent
                      content={post.excerpt}
                      className="mt-3 text-base font-medium leading-relaxed text-ink/90 sm:text-lg"
                    />
                  </div>
                )}

                {/* 3-Card Article Snapshot Strip */}
                <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-4">
                  {[
                    { icon: BookOpen, label: "Read Time", value: stats.readTime },
                    {
                      icon: FileText,
                      label: "Format",
                      value: stats.words >= 800 ? "Deep-Dive Guide" : "Practical Guide",
                    },
                    {
                      icon: Layers,
                      label: "Sections",
                      value: headings.length ? `${headings.length} topics` : "Full Guide",
                    },
                  ].map(({ icon: Icon, label, value }) => (
                    <div
                      key={label}
                      className="rounded-2xl border border-neutral-200 bg-white p-3.5 text-center sm:p-4"
                    >
                      <Icon size={16} className="mx-auto text-accentDark" aria-hidden="true" />
                      <p className="mt-1.5 text-sm font-semibold text-ink sm:text-base">{value}</p>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                        {label}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Rich Article Body (supports headings, tables, lists, blockquotes, Conclusion band) */}
                <div className="mt-8">
                  <BlogContent content={post.content} rich />
                </div>

                {/* FAQs (from Blog CMS) */}
                {Array.isArray(post.faqs) && post.faqs.some((f) => f?.question && f?.answer) && (
                  <section className="mt-12 border-t border-neutral-200 pt-10" aria-label="Frequently Asked Questions">
                    <h2 className="text-2xl font-medium tracking-tight text-ink sm:text-3xl">
                      Frequently Asked Questions
                    </h2>
                    <div className="mt-5 space-y-3">
                      {post.faqs
                        .filter((f) => f?.question && f?.answer)
                        .map((faq, idx) => (
                          <details
                            key={idx}
                            className="group rounded-2xl border border-neutral-200 bg-white p-5 transition-colors open:border-accent/40"
                          >
                            <summary className="cursor-pointer list-none text-sm font-semibold text-ink sm:text-base">
                              {faq.question}
                            </summary>
                            <p className="mt-3 text-sm leading-relaxed text-neutral-600">{faq.answer}</p>
                          </details>
                        ))}
                    </div>
                  </section>
                )}

                {/* Custom Blog CTA (from Blog CMS) */}
                {post.cta?.heading && (
                  <div className="mt-12 flex flex-col items-start justify-between gap-5 rounded-3xl bg-ink p-7 text-white sm:flex-row sm:items-center sm:p-9">
                    <div>
                      <h3 className="text-xl font-medium sm:text-2xl">{post.cta.heading}</h3>
                      {post.cta.text && <p className="mt-1.5 text-sm text-white/70">{post.cta.text}</p>}
                    </div>
                    <Link
                      to={post.cta.buttonLink || "/contact"}
                      className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full bg-accent px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:bg-white"
                    >
                      {post.cta.buttonLabel || "Start a project"} <ArrowUpRight size={14} strokeWidth={2.5} />
                    </Link>
                  </div>
                )}

                {/* Publisher / Editorial Card */}
                <div className="mt-14 flex flex-col gap-4 rounded-3xl border border-neutral-200 bg-mist/60 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-accentDark">
                      Published by
                    </p>
                    <p className="mt-1 text-lg font-semibold text-ink">{COMPANY.name}</p>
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

              {/* Right Sticky Sidebar */}
              <aside className="space-y-5 lg:sticky lg:top-24">
                {/* Table of Contents (always shows nicely) */}
                <div className="rounded-3xl border border-neutral-200 bg-mist/60 p-6">
                  <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-ink">
                    <ListOrdered size={15} className="text-accentDark" aria-hidden="true" />
                    Table of Contents
                  </p>
                  {headings.length > 0 ? (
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
                  ) : (
                    <p className="mt-3 text-xs leading-relaxed text-neutral-600">
                      Complete {stats.readTime} guide covering practical strategies, takeaways, and implementation steps.
                    </p>
                  )}
                </div>

                {/* Growth Services Links */}
                <div className="rounded-3xl border border-neutral-200 bg-white p-6">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink">
                    Growth Solutions
                  </p>
                  <ul className="mt-4 divide-y divide-neutral-100">
                    {SERVICES.map((s) => (
                      <li key={s.title}>
                        <Link
                          to={SERVICE_ROUTES[s.title]}
                          className="group flex items-center justify-between py-2.5 text-xs font-medium text-neutral-700 transition-colors hover:text-accentDark"
                        >
                          <span>{s.title}</span>
                          <ArrowUpRight
                            size={13}
                            className="text-neutral-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accentDark"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Talk to an Expert Dark Card */}
                <div className="relative overflow-hidden rounded-3xl bg-ink p-6 text-white shadow-xl">
                  <div
                    className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-accent/20 blur-2xl"
                    aria-hidden="true"
                  />
                  <p className="relative text-[11px] font-bold uppercase tracking-widest text-accent">
                    Talk to an Expert
                  </p>
                  <p className="relative mt-2 text-lg font-medium leading-snug">
                    Ready to scale with AI &amp; digital marketing?
                  </p>
                  <div className="relative mt-4 space-y-2 text-xs text-white/70">
                    <a href={`mailto:${COMPANY.email}`} className="flex items-center gap-2 hover:text-white">
                      <Mail size={13} className="text-accent" />
                      {COMPANY.email}
                    </a>
                    <a href={COMPANY.phoneHref} className="flex items-center gap-2 hover:text-white">
                      <Phone size={13} className="text-accent" />
                      {COMPANY.phone}
                    </a>
                  </div>
                  <Link
                    to="/contact"
                    className="relative mt-5 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-accent px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:bg-white"
                  >
                    Book a free call <ArrowUpRight size={14} strokeWidth={2.5} />
                  </Link>
                </div>
              </aside>
            </div>

            {/* Related / Continue Reading (3 cards in 1 row) */}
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

                <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {related.map((item) => {
                    const itemCategory = getPostCategory(item);
                    return (
                    <Link
                      key={item.id}
                      to={getArticlePath(item)}
                      className="group flex flex-col overflow-hidden rounded-3xl border border-neutral-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                    >
                      <div className="aspect-[16/10] overflow-hidden bg-ink">
                        <img
                          src={item.image_url}
                          alt={htmlToText(item.title)}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-5">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accentDark">
                              {itemCategory.label}
                            </span>
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                              {new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(item.created_at))}
                            </p>
                          </div>
                          <h3 className="mt-2.5 line-clamp-2 text-lg font-medium leading-snug text-ink transition-colors group-hover:text-accentDark">
                            {htmlToText(item.title)}
                          </h3>
                        </div>
                        <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink group-hover:text-accentDark">
                          Read article <ArrowUpRight size={13} />
                        </span>
                      </div>
                    </Link>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Bottom Scale CTA */}
            <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-3xl bg-ink p-8 text-white sm:flex-row sm:items-center sm:p-12">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
                  Ready to Grow?
                </p>
                <h2 className="mt-2 text-2xl font-medium tracking-tight sm:text-3xl">
                  Scale your business with {COMPANY.name}.
                </h2>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/contact"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-accent px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:bg-white"
                >
                  Start a project <ArrowUpRight size={14} strokeWidth={2.5} />
                </Link>
                <Link
                  to="/services"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-white hover:bg-white/10"
                >
                  Explore services
                </Link>
              </div>
            </div>
          </div>
        </article>
      )}
    </PageTransition>
  );
}
