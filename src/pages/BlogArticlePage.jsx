import { useEffect, useState } from "react";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { getPublishedPost } from "../lib/blogs.js";
import BlogContent, { htmlToText } from "../components/BlogContent.jsx";
import { PageTransition } from "../components/PageShell.jsx";

export default function BlogArticlePage() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  return (
    <PageTransition>
      <article className="min-h-screen bg-paper pb-24 pt-32 sm:pt-40">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <Link to="/blog" className="inline-flex items-center gap-2 text-sm font-bold text-ink/60 transition hover:text-accent">
            <ArrowLeft size={16} aria-hidden="true" /> All articles
          </Link>
          {loading && <p className="mt-12 text-ink/60" role="status">Loading article…</p>}
          {!loading && error && <p className="mt-12 text-red-700" role="alert">{error}</p>}
          {!loading && !error && !post && (
            <div className="mt-12">
              <h1 className="text-4xl font-medium tracking-tight">Article not found</h1>
              <p className="mt-3 text-ink/60">This article may have been removed or is not published.</p>
            </div>
          )}
          {!loading && !error && post && (
            <>
              <p className="mt-10 text-xs font-bold uppercase tracking-[0.2em] text-accent">Inforag insights</p>
              <h1 className="mt-4 text-4xl font-medium leading-tight tracking-tighter sm:text-6xl">{htmlToText(post.title)}</h1>
              <p className="mt-5 flex items-center gap-2 text-sm text-ink/50">
                <CalendarDays size={15} aria-hidden="true" />
                {new Intl.DateTimeFormat("en", { dateStyle: "long" }).format(new Date(post.created_at))}
              </p>
              <img src={post.image_url} alt="" className="mt-10 max-h-[560px] w-full rounded-3xl object-cover" />
              {post.excerpt && <BlogContent content={post.excerpt} className="mt-9 text-xl leading-relaxed text-ink/70" />}
              <BlogContent content={post.content} className="mt-8 text-base leading-8 text-ink/80 sm:text-lg" />
            </>
          )}
        </div>
      </article>
    </PageTransition>
  );
}
