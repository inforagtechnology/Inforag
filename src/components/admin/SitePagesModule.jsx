import { useEffect, useState } from "react";
import { Briefcase, Eye, EyeOff, FileEdit, Globe, Plus, Save, Trash2 } from "lucide-react";
import { deleteSitePage, saveSitePage, saveSiteSettings } from "../../lib/adminApi.js";
import { slugify } from "../../lib/blogSeo.js";
import { clearPageContentCache } from "../../lib/usePageContent.js";
import { WORKS as DEFAULT_WORKS } from "../../data.js";

const CORE_ROUTES = [
  { label: "Home", path: "/", slug: "core-home", defTitle: "We Build Digital Products", defAccent: "That Grow Businesses", defSub: "AI automation, digital marketing, SEO, and high-converting websites." },
  { label: "Company", path: "/company", slug: "core-company", defTitle: "Built to simplify.", defAccent: "Designed to grow.", defSub: "One accountable team combining creativity and engineering." },
  { label: "Services", path: "/services", slug: "core-services", defTitle: "Everything your business needs", defAccent: "to grow online.", defSub: "Six focused service lines engineered for measurable outcomes." },
  { label: "Works", path: "/works", slug: "core-works", defTitle: "Smarter workflows.", defAccent: "More meaningful growth.", defSub: "Explore how AI automation and digital marketing simplify work and grow businesses." },
  { label: "Blog", path: "/blog", slug: "core-blog", defTitle: "The Inforag", defAccent: "Blog.", defSub: "Practical playbooks on AI automation, digital marketing, SEO, and building products that convert." },
  { label: "Careers", path: "/careers", slug: "core-careers", defTitle: "Work at Inforag.", defAccent: "Grow with the team.", defSub: "Share your details and attach a resume to apply directly." },
  { label: "Contact Us", path: "/contact", slug: "core-contact", defTitle: "Let’s grow", defAccent: "together.", defSub: "Share your goals, timeline, or rough idea." },
];

export default function SitePagesModule({
  darkMode,
  pages = [],
  settings,
  onRefresh,
}) {
  const [sub, setSub] = useState("content"); // 'content' | 'works' | 'pages' | 'visibility'
  const [selectedCore, setSelectedCore] = useState(CORE_ROUTES[0].slug);
  const [coreForm, setCoreForm] = useState({
    id: null,
    label: "",
    title: "",
    accent: "",
    subtitle: "",
    meta_title: "",
    meta_description: "",
  });

  const [worksList, setWorksList] = useState(() =>
    Array.isArray(settings?.works) && settings.works.length ? settings.works : DEFAULT_WORKS
  );
  const [workForm, setWorkForm] = useState({ idx: null, client: "", title: "", text: "", tags: "" });

  const [customForm, setCustomForm] = useState({ id: null, title: "", slug: "", body: "", meta_title: "", meta_description: "", is_visible: true });
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const meta = CORE_ROUTES.find((r) => r.slug === selectedCore) || CORE_ROUTES[0];
    const existing = pages.find((p) => p.slug === meta.slug);
    const c = existing?.content || {};
    setCoreForm({
      id: existing?.id || null,
      label: c.label || meta.label,
      title: c.title || meta.defTitle,
      accent: c.accent || meta.defAccent,
      subtitle: c.subtitle || meta.defSub,
      meta_title: existing?.meta_title || "",
      meta_description: existing?.meta_description || "",
    });
  }, [selectedCore, pages]);

  useEffect(() => {
    if (Array.isArray(settings?.works) && settings.works.length) {
      setWorksList(settings.works);
    }
  }, [settings?.works]);

  const cardCls = darkMode ? "border-white/10 bg-[#141414] text-white" : "border-neutral-200 bg-white text-ink";
  const mutedCls = darkMode ? "text-white/55" : "text-neutral-500";
  const softBg = darkMode ? "bg-white/5" : "bg-mist/50";
  const inputCls = darkMode
    ? "border-white/15 bg-[#0A0A0A] text-white placeholder-white/35 focus:border-accent"
    : "border-neutral-300 bg-white text-ink placeholder-neutral-400 focus:border-accent";

  const visibilityMap = settings?.pageVisibility || {};
  const customPages = pages.filter((p) => p.is_custom && !p.slug.startsWith("core-"));

  const handleSaveCoreContent = async (e) => {
    e.preventDefault();
    const meta = CORE_ROUTES.find((r) => r.slug === selectedCore);
    if (!meta) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await saveSitePage(
        {
          slug: meta.slug,
          title: meta.label,
          is_custom: false,
          is_visible: true,
          content: {
            label: coreForm.label.trim(),
            title: coreForm.title.trim(),
            accent: coreForm.accent.trim(),
            subtitle: coreForm.subtitle.trim(),
          },
          meta_title: coreForm.meta_title.trim(),
          meta_description: coreForm.meta_description.trim(),
        },
        coreForm.id
      );
      clearPageContentCache();
      await onRefresh();
      setNotice(`Saved main content for ${meta.label} (${meta.path}).`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveWork = async (e) => {
    e.preventDefault();
    if (!workForm.client.trim() || !workForm.title.trim()) {
      setError("Client name and title are required.");
      return;
    }
    const item = {
      client: workForm.client.trim(),
      title: workForm.title.trim(),
      text: workForm.text.trim(),
      tags: workForm.tags.split(",").map((t) => t.trim()).filter(Boolean),
    };
    const next = [...worksList];
    if (workForm.idx !== null) next[workForm.idx] = item;
    else next.push(item);

    setBusy(true);
    setError("");
    try {
      await saveSiteSettings({ ...settings, works: next });
      setWorksList(next);
      setWorkForm({ idx: null, client: "", title: "", text: "", tags: "" });
      await onRefresh();
      setNotice("Case study saved to Supabase.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteWork = async (idx) => {
    if (!window.confirm("Remove this case study?")) return;
    const next = worksList.filter((_, i) => i !== idx);
    setBusy(true);
    try {
      await saveSiteSettings({ ...settings, works: next });
      setWorksList(next);
      await onRefresh();
    } finally {
      setBusy(false);
    }
  };

  const handleSaveCustomPage = async (e) => {
    e.preventDefault();
    if (!customForm.title.trim()) return setError("Page title is required.");
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await saveSitePage(
        {
          title: customForm.title.trim(),
          slug: slugify(customForm.slug || customForm.title),
          is_custom: true,
          is_visible: customForm.is_visible,
          content: { body: customForm.body },
          meta_title: customForm.meta_title,
          meta_description: customForm.meta_description,
        },
        customForm.id
      );
      setCustomForm({ id: null, title: "", slug: "", body: "", meta_title: "", meta_description: "", is_visible: true });
      await onRefresh();
      setNotice("Custom page saved (/p/slug).");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const toggleNavVisibility = async (path) => {
    setBusy(true);
    try {
      const nextVis = { ...visibilityMap, [path]: visibilityMap[path] === false ? true : false };
      await saveSiteSettings({ ...settings, pageVisibility: nextVis });
      await onRefresh();
      setNotice(`Updated navigation visibility for ${path}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">Site Pages &amp; Content</h2>
        <p className={`text-xs ${mutedCls}`}>
          Edit main content of every page, manage Case Studies (/works), custom pages (/p/:slug), and nav visibility.
        </p>
      </div>

      <div className={`inline-flex flex-wrap gap-1.5 rounded-2xl border p-1.5 ${cardCls}`}>
        {[
          ["content", "Core Page Content", FileEdit],
          ["works", "Works / Case Studies", Briefcase],
          ["pages", "Custom Pages (/p/:slug)", Globe],
          ["visibility", "Nav Visibility", Eye],
        ].map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSub(id)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
              sub === id ? "bg-accent text-ink" : mutedCls
            }`}
          >
            <Icon size={13} /> {label}
          </button>
        ))}
      </div>

      {notice && <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-500">{notice}</p>}
      {error && <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-xs text-red-500">{error}</p>}

      {/* 1) CORE PAGE CONTENT EDITOR */}
      {sub === "content" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className={`space-y-1.5 rounded-2xl border p-4 lg:col-span-4 ${cardCls}`}>
            <p className={`px-2 pb-2 text-[10px] font-bold uppercase tracking-wider ${mutedCls}`}>Select Page</p>
            {CORE_ROUTES.map((r) => {
              const hasSaved = pages.some((p) => p.slug === r.slug);
              return (
                <button
                  key={r.slug}
                  type="button"
                  onClick={() => setSelectedCore(r.slug)}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
                    selectedCore === r.slug
                      ? "bg-accent text-ink"
                      : darkMode
                        ? "hover:bg-white/5"
                        : "hover:bg-mist"
                  }`}
                >
                  <span>
                    {r.label} <span className="opacity-60">({r.path})</span>
                  </span>
                  {hasSaved && <span className="h-2 w-2 rounded-full bg-emerald-500" title="Custom content saved" />}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSaveCoreContent} className={`space-y-4 rounded-2xl border p-5 lg:col-span-8 ${cardCls}`}>
            <h3 className="text-sm font-semibold">
              Edit {CORE_ROUTES.find((r) => r.slug === selectedCore)?.label} Page
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold">Eyebrow Label</label>
                <input
                  value={coreForm.label}
                  onChange={(e) => setCoreForm((p) => ({ ...p, label: e.target.value }))}
                  className={`mt-1 w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
                />
              </div>
              <div>
                <label className="text-xs font-semibold">Main Title</label>
                <input
                  value={coreForm.title}
                  onChange={(e) => setCoreForm((p) => ({ ...p, title: e.target.value }))}
                  className={`mt-1 w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold">Highlighted Accent Phrase</label>
              <input
                value={coreForm.accent}
                onChange={(e) => setCoreForm((p) => ({ ...p, accent: e.target.value }))}
                className={`mt-1 w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
              />
            </div>
            <div>
              <label className="text-xs font-semibold">Subtitle / Intro Paragraph</label>
              <textarea
                rows={3}
                value={coreForm.subtitle}
                onChange={(e) => setCoreForm((p) => ({ ...p, subtitle: e.target.value }))}
                className={`mt-1 w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
              />
            </div>
            <div className="grid gap-3 border-t border-inherit pt-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold">SEO Meta Title</label>
                <input
                  value={coreForm.meta_title}
                  onChange={(e) => setCoreForm((p) => ({ ...p, meta_title: e.target.value }))}
                  placeholder="Optional override"
                  className={`mt-1 w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
                />
              </div>
              <div>
                <label className="text-xs font-semibold">SEO Meta Description</label>
                <input
                  value={coreForm.meta_description}
                  onChange={(e) => setCoreForm((p) => ({ ...p, meta_description: e.target.value }))}
                  placeholder="Optional override"
                  className={`mt-1 w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-ink hover:bg-accentDark hover:text-white disabled:opacity-60"
            >
              <Save size={14} /> {busy ? "Saving..." : "Save Page Content"}
            </button>
          </form>
        </div>
      )}

      {/* 2) WORKS / CASE STUDIES CMS */}
      {sub === "works" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form onSubmit={handleSaveWork} className={`space-y-3 rounded-2xl border p-5 lg:col-span-5 ${cardCls}`}>
            <h3 className="text-sm font-semibold">
              {workForm.idx !== null ? "Edit Case Study" : "Add Case Study"}
            </h3>
            <input
              value={workForm.client}
              onChange={(e) => setWorkForm((p) => ({ ...p, client: e.target.value }))}
              placeholder="Client / Project Name *"
              className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
            />
            <input
              value={workForm.title}
              onChange={(e) => setWorkForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="Outcome Headline *"
              className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
            />
            <textarea
              rows={4}
              value={workForm.text}
              onChange={(e) => setWorkForm((p) => ({ ...p, text: e.target.value }))}
              placeholder="Short description of the result..."
              className={`w-full rounded-xl border p-3 text-xs focus:outline-none ${inputCls}`}
            />
            <input
              value={workForm.tags}
              onChange={(e) => setWorkForm((p) => ({ ...p, tags: e.target.value }))}
              placeholder="Tags (comma-separated, e.g. AI Automation, SEO)"
              className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
            />
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-ink"
              >
                <Plus size={13} /> {workForm.idx !== null ? "Update" : "Add"}
              </button>
              {workForm.idx !== null && (
                <button
                  type="button"
                  onClick={() => setWorkForm({ idx: null, client: "", title: "", text: "", tags: "" })}
                  className="rounded-xl border border-inherit px-3 py-2 text-xs font-semibold"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className={`space-y-3 rounded-2xl border p-5 lg:col-span-7 ${cardCls}`}>
            <h3 className="text-sm font-semibold">Live Case Studies ({worksList.length})</h3>
            {worksList.map((w, i) => (
              <div key={`${w.client}-${i}`} className={`rounded-xl border border-inherit p-3.5 ${softBg}`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-accent">{w.client}</p>
                    <p className="text-sm font-semibold">{w.title}</p>
                    <p className={`mt-1 text-xs ${mutedCls}`}>{w.text}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {(w.tags || []).map((t) => (
                        <span key={t} className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-semibold text-accent">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setWorkForm({
                          idx: i,
                          client: w.client || "",
                          title: w.title || "",
                          text: w.text || "",
                          tags: (w.tags || []).join(", "),
                        })
                      }
                      className="rounded-lg border border-inherit px-2.5 py-1 text-[11px] font-semibold hover:border-accent"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteWork(i)}
                      className="grid h-7 w-7 place-items-center rounded-lg border border-red-500/30 text-red-500"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3) CUSTOM PAGES */}
      {sub === "pages" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form onSubmit={handleSaveCustomPage} className={`space-y-3 rounded-2xl border p-5 lg:col-span-6 ${cardCls}`}>
            <h3 className="text-sm font-semibold">{customForm.id ? "Edit Custom Page" : "Create Custom Page (/p/:slug)"}</h3>
            <input
              value={customForm.title}
              onChange={(e) => setCustomForm((p) => ({ ...p, title: e.target.value, slug: p.id ? p.slug : slugify(e.target.value) }))}
              placeholder="Page title *"
              className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
            />
            <input
              value={customForm.slug}
              onChange={(e) => setCustomForm((p) => ({ ...p, slug: slugify(e.target.value) }))}
              placeholder="url-slug"
              className={`w-full rounded-xl border px-3 py-2 font-mono text-xs focus:outline-none ${inputCls}`}
            />
            <textarea
              rows={6}
              value={customForm.body}
              onChange={(e) => setCustomForm((p) => ({ ...p, body: e.target.value }))}
              placeholder="HTML or plain content for this custom page..."
              className={`w-full rounded-xl border p-3 text-xs focus:outline-none ${inputCls}`}
            />
            <input
              value={customForm.meta_title}
              onChange={(e) => setCustomForm((p) => ({ ...p, meta_title: e.target.value }))}
              placeholder="SEO Meta Title"
              className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
            />
            <textarea
              rows={2}
              value={customForm.meta_description}
              onChange={(e) => setCustomForm((p) => ({ ...p, meta_description: e.target.value }))}
              placeholder="SEO Meta Description"
              className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
            />
            <div className="flex items-center justify-between pt-1">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={customForm.is_visible}
                  onChange={(e) => setCustomForm((p) => ({ ...p, is_visible: e.target.checked }))}
                  className="accent-accent"
                />
                Visible publicly
              </label>
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-ink"
              >
                <Save size={13} /> {customForm.id ? "Update Page" : "Save Page"}
              </button>
            </div>
          </form>

          <div className={`space-y-3 rounded-2xl border p-5 lg:col-span-6 ${cardCls}`}>
            <h3 className="text-sm font-semibold">Live Custom Pages</h3>
            {customPages.length === 0 ? (
              <p className={`text-xs ${mutedCls}`}>No custom pages created yet.</p>
            ) : (
              customPages.map((p) => (
                <div key={p.id} className={`flex items-center justify-between gap-2 rounded-xl border border-inherit p-3 ${softBg}`}>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold">{p.title}</p>
                    <a href={`/p/${p.slug}`} target="_blank" rel="noreferrer" className="text-[11px] text-accent hover:underline">
                      /p/{p.slug}
                    </a>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setCustomForm({
                          id: p.id,
                          title: p.title,
                          slug: p.slug,
                          body: p.content?.body || "",
                          meta_title: p.meta_title || "",
                          meta_description: p.meta_description || "",
                          is_visible: p.is_visible !== false,
                        })
                      }
                      className="rounded-lg border border-inherit px-2.5 py-1 text-[11px] font-semibold hover:border-accent"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!window.confirm(`Delete /p/${p.slug}?`)) return;
                        await deleteSitePage(p.id);
                        await onRefresh();
                      }}
                      className="grid h-7 w-7 place-items-center rounded-lg border border-red-500/30 text-red-500"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 4) NAV VISIBILITY */}
      {sub === "visibility" && (
        <div className={`space-y-3 rounded-2xl border p-5 ${cardCls}`}>
          <h3 className="text-sm font-semibold">Header Navigation Visibility</h3>
          <p className={`text-xs ${mutedCls}`}>Hide or show core pages in the website header without deleting code.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CORE_ROUTES.map((route) => {
              const visible = visibilityMap[route.path] !== false;
              return (
                <div key={route.path} className={`flex items-center justify-between rounded-xl border border-inherit p-3.5 ${softBg}`}>
                  <div>
                    <p className="text-sm font-semibold">{route.label}</p>
                    <p className={`text-[11px] ${mutedCls}`}>{route.path}</p>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => toggleNavVisibility(route.path)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold ${
                      visible ? "bg-emerald-500/15 text-emerald-500" : "bg-neutral-500/15 text-neutral-400"
                    }`}
                  >
                    {visible ? <Eye size={12} /> : <EyeOff size={12} />}
                    {visible ? "Visible" : "Hidden"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
