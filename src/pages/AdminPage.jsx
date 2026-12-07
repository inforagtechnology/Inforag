import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, LogOut, UploadCloud } from "lucide-react";
import { Link } from "react-router-dom";
import { createPost, getAllPosts, getCurrentUserBlogAdminStatus, setPostPublished } from "../lib/blogs.js";
import { isSupabaseConfigured, supabase } from "../lib/supabase.js";

function slugify(value) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function AdminPage() {
  const [session, setSession] = useState(null);
  const [isBlogAdmin, setIsBlogAdmin] = useState(null);
  const [checkingSession, setCheckingSession] = useState(isSupabaseConfigured);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const [published, setPublished] = useState(true);
  const [posts, setPosts] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;
    supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active) return;
      if (sessionError) setError(sessionError.message);
      setSession(data.session);
      setCheckingSession(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setCheckingSession(false);
      setError("");
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const refreshPosts = useCallback(async () => {
    const items = await getAllPosts();
    setPosts(items);
  }, []);

  useEffect(() => {
    if (!session) {
      setIsBlogAdmin(null);
      return undefined;
    }

    let active = true;
    setIsBlogAdmin(null);
    getCurrentUserBlogAdminStatus()
      .then((isAdmin) => {
        if (active) setIsBlogAdmin(isAdmin);
      })
      .catch((cause) => {
        if (!active) return;
        setIsBlogAdmin(false);
        setError(cause.message || "Unable to verify administrator access. Run the latest Supabase schema.");
      });

    return () => {
      active = false;
    };
  }, [session]);

  useEffect(() => {
    if (!session || !isBlogAdmin) return;
    refreshPosts().catch((cause) => setError(cause.message || "Unable to load posts."));
  }, [session, isBlogAdmin, refreshPosts]);

  async function handleLogin(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const { error: loginError } = await supabase.auth.signInWithPassword({ email, password });
    if (loginError) setError(loginError.message);
    setBusy(false);
  }

  async function handleCreatePost(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!image) {
      setError("Choose a cover image before publishing.");
      return;
    }
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await createPost({ title: title.trim(), slug: slug.trim(), excerpt: excerpt.trim(), content: content.trim(), image, published });
      setTitle("");
      setSlug("");
      setExcerpt("");
      setContent("");
      setImage(null);
      form.reset();
      await refreshPosts();
      setNotice(published ? "Article published." : "Draft saved.");
    } catch (cause) {
      setError(cause.message || "Unable to save the article.");
    } finally {
      setBusy(false);
    }
  }

  async function handlePublishToggle(post) {
    setBusy(true);
    setError("");
    try {
      await setPostPublished(post.id, !post.published);
      await refreshPosts();
    } catch (cause) {
      setError(cause.message || "Unable to update the article.");
    } finally {
      setBusy(false);
    }
  }

  async function handleLogout() {
    setError("");
    const { error: logoutError } = await supabase.auth.signOut();
    if (logoutError) setError(logoutError.message);
  }

  return (
    <div className="min-h-screen bg-mist px-4 py-8 text-ink sm:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-center justify-between gap-4">
          <Link to="/" className="text-lg font-bold tracking-tight">Inforag <span className="text-accent">/ Admin</span></Link>
          {session && (
            <button type="button" onClick={handleLogout} className="inline-flex items-center gap-2 rounded-full border border-black/15 px-4 py-2 text-sm font-medium hover:bg-white">
              <LogOut size={15} aria-hidden="true" /> Sign out
            </button>
          )}
        </div>

        {!isSupabaseConfigured && (
          <div className="mt-10 rounded-2xl border border-red-200 bg-white p-6 text-red-800" role="alert">
            Supabase is not configured. Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to your local environment.
          </div>
        )}

        {isSupabaseConfigured && checkingSession && <p className="mt-10 text-ink/60" role="status">Checking your session…</p>}

        {isSupabaseConfigured && !checkingSession && !session && (
          <form onSubmit={handleLogin} className="mx-auto mt-16 max-w-md rounded-3xl border border-black/10 bg-white p-7 shadow-sm sm:p-9">
            <h1 className="text-3xl font-medium tracking-tight">Admin sign in</h1>
            <p className="mt-2 text-sm leading-relaxed text-ink/60">Sign in with an authorized Supabase account to manage blog posts.</p>
            {error && <p className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
            <label className="mt-6 block text-sm font-medium">
              Email
              <input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 w-full rounded-xl border border-black/15 px-4 py-3 outline-none focus:border-accent" />
            </label>
            <label className="mt-4 block text-sm font-medium">
              Password
              <input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 w-full rounded-xl border border-black/15 px-4 py-3 outline-none focus:border-accent" />
            </label>
            <button disabled={busy} className="mt-6 w-full rounded-full bg-ink px-5 py-3 font-bold text-white transition hover:bg-accent hover:text-ink disabled:opacity-50">
              {busy ? "Signing in…" : "Sign in"}
            </button>
            <Link to="/blog" className="mt-5 inline-flex items-center gap-2 text-sm text-ink/60 hover:text-accent"><ArrowLeft size={15} /> Back to blog</Link>
          </form>
        )}

        {session && isBlogAdmin === null && (
          <p className="mt-10 text-ink/60" role="status">Verifying administrator access…</p>
        )}

        {session && isBlogAdmin === false && (
          <div className="mt-10 rounded-2xl border border-red-200 bg-white p-6 text-red-800" role="alert">
            <h1 className="font-bold">This account is not authorized to manage blog posts.</h1>
            <p className="mt-2 text-sm">In the Supabase SQL Editor, allowlist the signed-in user:</p>
            <pre className="mt-3 overflow-x-auto rounded-xl bg-red-50 p-3 text-xs text-ink">
              {`insert into public.blog_admins (user_id) values ('${session.user.id}') on conflict do nothing;`}
            </pre>
            {error && <p className="mt-3 text-sm">{error}</p>}
          </div>
        )}

        {session && isBlogAdmin && (
          <div className="mt-10 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <section className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent">New article</p>
              <h1 className="mt-2 text-3xl font-medium tracking-tight">Write a blog post</h1>
              <form onSubmit={handleCreatePost} className="mt-7 space-y-5">
                <label className="block text-sm font-medium">
                  Title
                  <input required maxLength={160} value={title} onChange={(event) => {
                    setTitle(event.target.value);
                    setSlug(slugify(event.target.value));
                  }} className="mt-2 w-full rounded-xl border border-black/15 px-4 py-3 outline-none focus:border-accent" />
                </label>
                <label className="block text-sm font-medium">
                  URL slug
                  <input required pattern="[a-z0-9]+(-[a-z0-9]+)*" title="Use lowercase letters, numbers, and hyphens." value={slug} onChange={(event) => setSlug(slugify(event.target.value))} className="mt-2 w-full rounded-xl border border-black/15 px-4 py-3 outline-none focus:border-accent" />
                </label>
                <label className="block text-sm font-medium">
                  Short description
                  <textarea required rows="2" maxLength={300} value={excerpt} onChange={(event) => setExcerpt(event.target.value)} className="mt-2 w-full resize-y rounded-xl border border-black/15 px-4 py-3 outline-none focus:border-accent" />
                </label>
                <label className="block text-sm font-medium">
                  Article content
                  <textarea required rows="9" value={content} onChange={(event) => setContent(event.target.value)} placeholder="Write your article. Separate paragraphs with a blank line." className="mt-2 w-full resize-y rounded-xl border border-black/15 px-4 py-3 outline-none focus:border-accent" />
                </label>
                <label className="block text-sm font-medium">
                  Cover image
                  <span className="mt-2 flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-black/20 px-4 py-4 text-sm text-ink/60 hover:border-accent">
                    <UploadCloud size={19} aria-hidden="true" />
                    {image ? image.name : "Choose an image"}
                    <input type="file" accept="image/*" required onChange={(event) => setImage(event.target.files?.[0] || null)} className="sr-only" />
                  </span>
                </label>
                <label className="flex items-center gap-3 text-sm font-medium">
                  <input type="checkbox" checked={published} onChange={(event) => setPublished(event.target.checked)} className="h-4 w-4 accent-[#DA7844]" />
                  Publish immediately
                </label>
                <button disabled={busy} className="w-full rounded-full bg-accent px-5 py-3 font-bold text-ink transition hover:bg-ink hover:text-white disabled:opacity-50">
                  {busy ? "Saving…" : published ? "Publish article" : "Save draft"}
                </button>
              </form>
              {error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
              {notice && <p className="mt-4 rounded-xl bg-green-50 p-3 text-sm text-green-800" role="status">{notice}</p>}
            </section>

            <section>
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent">Content</p>
                  <h2 className="mt-2 text-3xl font-medium tracking-tight">Your articles</h2>
                </div>
                <Link to="/blog" className="text-sm font-bold text-ink/60 hover:text-accent">View blog</Link>
              </div>
              <div className="mt-5 space-y-3">
                {posts.map((post) => (
                  <article key={post.id} className="flex gap-4 rounded-2xl border border-black/10 bg-white p-4">
                    <img src={post.image_url} alt="" className="h-20 w-20 shrink-0 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <h3 className="line-clamp-2 font-semibold leading-snug">{post.title}</h3>
                      <p className="mt-1 text-xs text-ink/50">{post.published ? "Published" : "Draft"}</p>
                      <button type="button" disabled={busy} onClick={() => handlePublishToggle(post)} className="mt-2 text-xs font-bold text-accentDark hover:underline disabled:opacity-50">
                        {post.published ? "Unpublish" : "Publish"}
                      </button>
                    </div>
                  </article>
                ))}
                {posts.length === 0 && <p className="rounded-2xl border border-black/10 bg-white p-5 text-sm text-ink/60">Your posts will appear here after you save one.</p>}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
