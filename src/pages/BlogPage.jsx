import { useEffect, useState } from "react";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import { Link } from "react-router-dom";
import { getPublishedPosts } from "../lib/blogs.js";
import BlogContent, { htmlToText } from "../components/BlogContent.jsx";
import { PageTransition } from "../components/PageShell.jsx";

function formatDate(value) {
  return new Intl.DateTimeFormat("en", { dateStyle: "long" }).format(new Date(value));
}

export default function BlogPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  return (
    <PageTransition>
      <section className="min-h-screen bg-paper pb-24 pt-32 sm:pt-40">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent sm:text-sm">Ideas & insights</p>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-5">
            <h1 className="max-w-3xl text-5xl font-medium tracking-tighter text-ink sm:text-7xl">The Inforag blog</h1>
            <p className="max-w-md text-base leading-relaxed text-ink/60 sm:text-lg">
              Practical perspectives on marketing, technology, automation, and growing a better business.
            </p>
          </div>

          {loading && <p className="mt-16 text-ink/60" role="status">Loading articles…</p>}
          {!loading && error && (
            <p className="mt-16 rounded-2xl border border-red-200 bg-red-50 p-5 text-red-800" role="alert">
              {error}
            </p>
          )}
          {!loading && !error && posts.length === 0 && (
            <p className="mt-16 rounded-2xl border border-black/10 bg-mist p-8 text-ink/60">
              No articles have been published yet. Please check back soon.
            </p>
          )}

          {!loading && !error && posts.length > 0 && (
            <div className="mt-14 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <article key={post.id} className="group overflow-hidden rounded-3xl border border-black/10 bg-white transition hover:-translate-y-1 hover:shadow-xl">
                  <Link to={`/blog/${post.slug}`} className="block h-full">
                    <div className="aspect-[1.55] overflow-hidden bg-mist">
                      <img src={post.image_url} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                    </div>
                    <div className="p-6 sm:p-7">
                      <p className="flex items-center gap-2 text-xs font-medium text-ink/50">
                        <CalendarDays size={14} aria-hidden="true" />
                        {formatDate(post.created_at)}
                      </p>
                      <h2 className="mt-4 text-2xl font-medium leading-tight tracking-tight text-ink">{htmlToText(post.title)}</h2>
                      <BlogContent content={post.excerpt} className="mt-3 line-clamp-3 leading-relaxed text-ink/60" />
                      <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-ink transition-colors group-hover:text-accent">
                        Read article <ArrowUpRight size={16} aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </PageTransition>
  );
}
