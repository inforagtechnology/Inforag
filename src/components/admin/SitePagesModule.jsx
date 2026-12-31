import { useEffect, useState } from "react";
import {
  Briefcase,
  ExternalLink,
  Eye,
  EyeOff,
  FileEdit,
  Globe,
  HelpCircle,
  LayoutTemplate,
  Monitor,
  Plus,
  RotateCcw,
  Save,
  Smartphone,
  Sparkles,
  Trash2,
} from "lucide-react";
import { deleteSitePage, saveSitePage, saveSiteSettings } from "../../lib/adminApi.js";
import { slugify } from "../../lib/blogSeo.js";
import { clearPageContentCache } from "../../lib/usePageContent.js";
import { WORKS as DEFAULT_WORKS } from "../../data.js";
import SiteSectionsEditor from "./SiteSectionsEditor.jsx";

const CORE_ROUTES = [
  {
    label: "Home",
    path: "/",
    slug: "core-home",
    theme: "dark",
    defLabel: "AI Automation & Digital Marketing Agency in Indore",
    defTitle: "We Build Digital Products",
    defAccent: "That Grow Businesses",
    defSub: "Custom web & SaaS platforms, AI automation, digital marketing, and SEO built for measurable growth.",
  },
  {
    label: "Company",
    path: "/company",
    slug: "core-company",
    theme: "dark",
    defLabel: "Company",
    defTitle: "Built to simplify.",
    defAccent: "Designed to grow.",
    defSub: "One accountable team combining creativity and engineering.",
  },
  {
    label: "Services",
    path: "/services",
    slug: "core-services",
    theme: "dark",
    defLabel: "Services",
    defTitle: "Everything your business needs",
    defAccent: "to grow online.",
    defSub: "Six focused service lines engineered for measurable outcomes.",
  },
  {
    label: "Works",
    path: "/works",
    slug: "core-works",
    theme: "dark",
    defLabel: "Works",
    defTitle: "Smarter workflows.",
    defAccent: "More meaningful growth.",
    defSub: "Explore how AI automation and digital marketing simplify work and grow businesses.",
  },
  {
    label: "Blog",
    path: "/blog",
    slug: "core-blog",
    theme: "light",
    defLabel: "Ideas & Insights",
    defTitle: "The Inforag",
    defAccent: "Blog.",
    defSub: "Practical playbooks on AI automation, digital marketing, SEO, and building products that convert.",
  },
  {
    label: "Careers",
    path: "/careers",
    slug: "core-careers",
    theme: "dark",
    defLabel: "Careers",
    defTitle: "Work at Inforag.",
    defAccent: "Grow with the team.",
    defSub: "Share your details and attach a resume to apply directly.",
  },
  {
    label: "Contact Us",
    path: "/contact",
    slug: "core-contact",
    theme: "dark",
    defLabel: "Contact Us",
    defTitle: "Ready when",
    defAccent: "you are.",
    defSub: "Book a discovery call or send your project brief. Our Indore and Glasgow teams respond within one business day.",
  },
];

export default function SitePagesModule({
  darkMode,
  pages = [],
  settings,
  onRefresh,
}) {
  const [sub, setSub] = useState("content"); // 'content' | 'works' | 'pages' | 'visibility'
  const [selectedCore, setSelectedCore] = useState(CORE_ROUTES[0].slug);
  const [previewDevice, setPreviewDevice] = useState("desktop"); // 'desktop' | 'mobile'
  const [customMode, setCustomMode] = useState("write"); // 'write' | 'preview'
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

  const [customForm, setCustomForm] = useState({
    id: null,
    title: "",
    slug: "",
    body: "",
    meta_title: "",
    meta_description: "",
    is_visible: true,
  });
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const activeMeta = CORE_ROUTES.find((r) => r.slug === selectedCore) || CORE_ROUTES[0];

  useEffect(() => {
    const meta = CORE_ROUTES.find((r) => r.slug === selectedCore) || CORE_ROUTES[0];
    const existing = pages.find((p) => p.slug === meta.slug);
    const c = existing?.content || {};
    setCoreForm({
      id: existing?.id || null,
      label: c.label || meta.defLabel,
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
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await saveSitePage(
        {
          slug: activeMeta.slug,
          title: activeMeta.label,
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
      setNotice(`Saved main content for ${activeMeta.label} (${activeMeta.path}). Live site updated.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleResetCore = () => {
    setCoreForm((p) => ({
      ...p,
      label: activeMeta.defLabel,
      title: activeMeta.defTitle,
      accent: activeMeta.defAccent,
      subtitle: activeMeta.defSub,
    }));
    setNotice("Reset fields to default copy. Click Save to apply live.");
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
      setCustomForm({
        id: null,
        title: "",
        slug: "",
        body: "",
        meta_title: "",
        meta_description: "",
        is_visible: true,
      });
      setCustomMode("write");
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

  const previewTags = workForm.tags
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">Site Pages &amp; Live Content Manager</h2>
        <p className={`text-xs ${mutedCls}`}>
          Edit main content of every page with real-time live preview, manage Case Studies (/works), custom pages (/p/:slug), and nav visibility.
        </p>
      </div>

      <div className={`inline-flex flex-wrap gap-1.5 rounded-2xl border p-1.5 ${cardCls}`}>
        {[
          ["content", "Core Page Content & Preview", FileEdit],
          ["sections", "Company & Stand Out", LayoutTemplate],
          ["faqs", "FAQs", HelpCircle],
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

      {notice && (
        <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-500">
          {notice}
        </p>
      )}
      {error && (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-xs text-red-500">
          {error}
        </p>
      )}

      {/* 1) CORE PAGE CONTENT EDITOR + LIVE PREVIEW */}
      {sub === "content" && (
        <div className="space-y-5">
          {/* Page selector pills */}
          <div className={`flex flex-wrap gap-2 rounded-2xl border p-3 ${cardCls}`}>
            {CORE_ROUTES.map((r) => {
              const hasSaved = pages.some((p) => p.slug === r.slug);
              const active = selectedCore === r.slug;
              return (
                <button
                  key={r.slug}
                  type="button"
                  onClick={() => setSelectedCore(r.slug)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-accent text-ink"
                      : darkMode
                        ? "bg-white/5 text-white/75 hover:bg-white/10"
                        : "bg-mist text-ink/75 hover:bg-neutral-200"
                  }`}
                >
                  <span>{r.label}</span>
                  <span className="text-[10px] opacity-65">{r.path}</span>
                  {hasSaved && (
                    <span
                      className={`h-2 w-2 rounded-full ${active ? "bg-ink" : "bg-emerald-500"}`}
                      title="Custom content saved"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Split Editor + Live Preview */}
          <div className="grid gap-6 xl:grid-cols-12 xl:items-start">
            {/* Left: Form */}
            <form onSubmit={handleSaveCoreContent} className={`space-y-4 rounded-2xl border p-5 xl:col-span-5 ${cardCls}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold">Edit {activeMeta.label}</h3>
                  <p className={`text-[11px] ${mutedCls}`}>Changes preview instantly on the right.</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetCore}
                    title="Reset to default text"
                    className={`inline-flex items-center gap-1 rounded-lg border border-inherit px-2.5 py-1.5 text-[11px] font-semibold hover:border-accent ${mutedCls}`}
                  >
                    <RotateCcw size={11} /> Default
                  </button>
                  <a
                    href={activeMeta.path}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-accent/40 bg-accent/10 px-2.5 py-1.5 text-[11px] font-bold text-accent hover:bg-accent hover:text-ink"
                  >
                    Live <ExternalLink size={11} />
                  </a>
                </div>
              </div>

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
                {activeMeta.slug === "core-home" && (
                  <p className={`mt-1 text-[10px] ${mutedCls}`}>
                    Home hero uses the rotating slide titles; Eyebrow Label &amp; SEO tags update live directly.
                  </p>
                )}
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

              <div className="space-y-3 border-t border-inherit pt-4">
                <p className={`text-[10px] font-bold uppercase tracking-wider ${mutedCls}`}>SEO Meta Tags</p>
                <div>
                  <label className="text-xs font-semibold">SEO Meta Title</label>
                  <input
                    value={coreForm.meta_title}
                    onChange={(e) => setCoreForm((p) => ({ ...p, meta_title: e.target.value }))}
                    placeholder={`${activeMeta.label} | Inforag Technology`}
                    className={`mt-1 w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold">SEO Meta Description</label>
                  <textarea
                    rows={2}
                    value={coreForm.meta_description}
                    onChange={(e) => setCoreForm((p) => ({ ...p, meta_description: e.target.value }))}
                    placeholder={coreForm.subtitle || "Short search description (140–158 chars)"}
                    className={`mt-1 w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-accent px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-ink hover:bg-accentDark hover:text-white disabled:opacity-60"
              >
                <Save size={14} /> {busy ? "Saving..." : "Save & Publish Live"}
              </button>
            </form>

            {/* Right: Real-Time Visual Preview + Google SERP Preview */}
            <div className={`space-y-4 rounded-2xl border p-5 xl:col-span-7 ${cardCls}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <h3 className="text-sm font-semibold">Live Main Content Preview</h3>
                </div>
                <div className={`inline-flex rounded-xl border border-inherit p-0.5`}>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("desktop")}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                      previewDevice === "desktop" ? "bg-accent text-ink" : mutedCls
                    }`}
                  >
                    <Monitor size={12} /> Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("mobile")}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                      previewDevice === "mobile" ? "bg-accent text-ink" : mutedCls
                    }`}
                  >
                    <Smartphone size={12} /> Mobile
                  </button>
                </div>
              </div>

              {/* Browser Frame Preview */}
              <div className="flex justify-center">
                <div
                  className={`overflow-hidden rounded-2xl border border-neutral-500/30 shadow-xl transition-all duration-300 ${
                    previewDevice === "mobile" ? "w-full max-w-[360px]" : "w-full"
                  }`}
                >
                  {/* Fake Browser Topbar */}
                  <div className="flex items-center gap-2 bg-[#1F1F1F] px-3.5 py-2 text-[11px] text-white/60">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500/70" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/70" />
                    <span className="ml-2 truncate rounded bg-white/10 px-2.5 py-0.5 font-mono text-[10px]">
                      inforag.com{activeMeta.path}
                    </span>
                  </div>

                  {/* Blog Light Theme Preview */}
                  {activeMeta.theme === "light" ? (
                    <div className="bg-paper px-6 py-10 text-ink sm:px-8 sm:py-12">
                      <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-accentDark">
                        <Sparkles size={12} />
                        {coreForm.label || "Ideas & Insights"}
                      </p>
                      <h1
                        className={`mt-2.5 font-medium leading-[1.08] tracking-tighter text-ink ${
                          previewDevice === "mobile" ? "text-3xl" : "text-4xl sm:text-5xl"
                        }`}
                      >
                        {coreForm.title || activeMeta.defTitle}{" "}
                        <span className="text-accent">{coreForm.accent || activeMeta.defAccent}</span>
                      </h1>
                      <p className="mt-3 max-w-xl text-sm leading-relaxed text-neutral-600">
                        {coreForm.subtitle || activeMeta.defSub}
                      </p>
                      <div className="mt-6 grid grid-cols-3 gap-2">
                        {[0, 1, 2].map((n) => (
                          <div key={n} className="h-14 rounded-xl border border-neutral-200 bg-mist/70" />
                        ))}
                      </div>
                    </div>
                  ) : (
                    /* Dark Editorial Hero Preview */
                    <div className="relative overflow-hidden bg-ink px-6 py-12 text-white sm:px-8 sm:py-14">
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-16 top-1/2 h-56 w-56 -translate-y-1/2 rounded-full border border-accent/25"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-6 top-1/2 h-32 w-32 -translate-y-1/2 rounded-full bg-accent/25 blur-2xl"
                      />
                      <div className="relative">
                        <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
                          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                          {coreForm.label || activeMeta.defLabel}
                        </p>
                        <h1
                          className={`mt-3 font-medium leading-[1.08] tracking-tighter ${
                            previewDevice === "mobile" ? "text-3xl" : "text-4xl sm:text-5xl"
                          }`}
                        >
                          {coreForm.title || activeMeta.defTitle}{" "}
                          <span className="text-accent">{coreForm.accent || activeMeta.defAccent}</span>
                        </h1>
                        <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/70">
                          {coreForm.subtitle || activeMeta.defSub}
                        </p>
                        <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-ink">
                          Start a Project
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Live Google Search Snippet Preview */}
              <div className={`rounded-xl border border-inherit p-4 ${softBg}`}>
                <p className={`text-[10px] font-bold uppercase tracking-wider ${mutedCls}`}>Google Search Preview (SERP)</p>
                <p className="mt-2 truncate text-[11px] text-emerald-500">
                  https://inforag.com{activeMeta.path}
                </p>
                <p className="mt-0.5 text-base font-medium leading-snug text-blue-400">
                  {coreForm.meta_title || `${coreForm.title} ${coreForm.accent} | Inforag Technology`}
                </p>
                <p className={`mt-1 line-clamp-2 text-xs leading-relaxed ${mutedCls}`}>
                  {coreForm.meta_description || coreForm.subtitle || activeMeta.defSub}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {(sub === "sections" || sub === "faqs") && (
        <SiteSectionsEditor
          mode={sub}
          darkMode={darkMode}
          settings={settings}
          onRefresh={onRefresh}
          onNotice={setNotice}
          onError={setError}
        />
      )}

      {/* 2) WORKS / CASE STUDIES CMS */}
      {sub === "works" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <form onSubmit={handleSaveWork} className={`space-y-3 rounded-2xl border p-5 ${cardCls}`}>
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

            {/* Live Case Study Card Preview */}
            {(workForm.client || workForm.title || workForm.text) && (
              <div className="rounded-2xl border border-white/10 bg-ink p-5 text-white">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
                  Live Preview · Case Study
                </p>
                <p className="mt-2 text-xl font-bold tracking-tight">{workForm.client || "Client Name"}</p>
                <p className="mt-1 text-sm text-white/85">{workForm.title || "Outcome headline"}</p>
                <p className="mt-2 text-xs leading-relaxed text-white/60">
                  {workForm.text || "Case study description will appear here."}
                </p>
                {previewTags.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {previewTags.map((t) => (
                      <span
                        key={t}
                        className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[10px] text-white/80"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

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

      {/* 3) CUSTOM PAGES WITH WRITE | PREVIEW */}
      {sub === "pages" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className={`space-y-3 rounded-2xl border p-5 lg:col-span-6 ${cardCls}`}>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold">
                {customForm.id ? "Edit Custom Page" : "Create Custom Page (/p/:slug)"}
              </h3>
              <div className="inline-flex rounded-xl border border-inherit p-0.5">
                <button
                  type="button"
                  onClick={() => setCustomMode("write")}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                    customMode === "write" ? "bg-accent text-ink" : mutedCls
                  }`}
                >
                  Write
                </button>
                <button
                  type="button"
                  onClick={() => setCustomMode("preview")}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                    customMode === "preview" ? "bg-accent text-ink" : mutedCls
                  }`}
                >
                  Preview
                </button>
              </div>
            </div>

            {customMode === "preview" ? (
              <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-paper p-6 text-ink">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-accentDark">
                  /p/{slugify(customForm.slug || customForm.title || "page-slug")}
                </p>
                <h2 className="mt-2 text-2xl font-medium tracking-tight">
                  {customForm.title || "Untitled Page"}
                </h2>
                <div
                  className="prose mt-4 max-w-none text-sm leading-relaxed text-neutral-700 [&_h2]:mt-4 [&_h2]:text-lg [&_h2]:font-semibold [&_p]:my-2"
                  dangerouslySetInnerHTML={{
                    __html: customForm.body || "<p><em>No content yet...</em></p>",
                  }}
                />
              </div>
            ) : (
              <form onSubmit={handleSaveCustomPage} className="space-y-3">
                <input
                  value={customForm.title}
                  onChange={(e) =>
                    setCustomForm((p) => ({
                      ...p,
                      title: e.target.value,
                      slug: p.id ? p.slug : slugify(e.target.value),
                    }))
                  }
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
            )}
          </div>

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
                      onClick={() => {
                        setCustomForm({
                          id: p.id,
                          title: p.title,
                          slug: p.slug,
                          body: p.content?.body || "",
                          meta_title: p.meta_title || "",
                          meta_description: p.meta_description || "",
                          is_visible: p.is_visible !== false,
                        });
                        setCustomMode("write");
                      }}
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
