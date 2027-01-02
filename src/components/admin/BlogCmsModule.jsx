import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Bold,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Code2,
  Edit3,
  Eye,
  FileUp,
  ImagePlus,
  Italic,
  LayoutGrid,
  Link2,
  List,
  ListOrdered,
  Plus,
  Redo2,
  RemoveFormatting,
  Search,
  Smile,
  Sparkles,
  Star,
  Strikethrough,
  Subscript,
  Superscript,
  Table2,
  Trash2,
  Underline,
  Undo2,
  Wand2,
} from "lucide-react";
import { BLOG_CATEGORIES } from "../../lib/blogCategories.js";
import { deleteBlogPost, saveBlogPost, uploadMediaFile } from "../../lib/adminApi.js";
import {
  autoOptimizeSeo,
  computeSeoScore,
  estimateReadingTime,
  generateFaqJsonLd,
  generateKeywordsFromArticle,
  importArticleFile,
  slugify,
} from "../../lib/blogSeo.js";
import BlogContent from "../BlogContent.jsx";
import SmartPasteModal from "./SmartPasteModal.jsx";

const EMOJIS = ["🚀", "✨", "💡", "📈", "🤖", "⚡", "🎯", "✅", "🔥", "📊", "🧠", "🛠️"];

function toLocalDateTimeInput(value) {
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const INTERNAL_LINKS = [
  { label: "Home", path: "/" },
  { label: "Company", path: "/company" },
  { label: "All Services", path: "/services" },
  { label: "AI Automation", path: "/services/ai-automation" },
  { label: "Digital Marketing", path: "/services/digital-marketing" },
  { label: "SEO & Content Marketing", path: "/services/seo-content-marketing" },
  { label: "Branding & Creative", path: "/services/branding-creative" },
  { label: "E-Commerce Growth", path: "/services/ecommerce-growth" },
  { label: "Websites & Landing Pages", path: "/services/websites-landing-pages" },
  { label: "Works", path: "/works" },
  { label: "Blog", path: "/blog" },
  { label: "Careers", path: "/careers" },
  { label: "Contact Us", path: "/contact" },
];

const EMPTY_FORM = {
  id: null,
  title: "",
  slug: "",
  status: "draft",
  scheduled_at: "",
  category: "ai-automation",
  excerpt: "",
  content: "<p></p>",
  image_url: "",
  image_path: "",
  cover_alt: "",
  author: "Inforag Editorial Team",
  featured: false,
  keywords: [],
  faqs: [],
  schema_json_text: "",
  cta: { heading: "", text: "", buttonLabel: "Start a project", buttonLink: "/contact" },
  meta_title: "",
  meta_description: "",
  canonical_url: "",
  reading_time_override: "",
  published_at: "",
  updated_at: "",
};

function AccordionPanel({ title, subtitle, open, onToggle, darkMode, children }) {
  return (
    <div
      className={`overflow-hidden rounded-2xl border ${
        darkMode ? "border-white/10 bg-[#141414]" : "border-neutral-200 bg-white"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
      >
        <div>
          <p className="text-sm font-semibold">{title}</p>
          {subtitle && (
            <p className={`text-xs ${darkMode ? "text-white/50" : "text-neutral-500"}`}>{subtitle}</p>
          )}
        </div>
        <ChevronDown
          size={16}
          className={`transition-transform duration-200 ${open ? "rotate-180 text-accent" : ""}`}
        />
      </button>
      {open && <div className="border-t border-inherit p-5">{children}</div>}
    </div>
  );
}

export default function BlogCmsModule({
  darkMode,
  blogs = [],
  events = [],
  onRefresh,
  openNewSignal,
  onClearNewSignal,
  editBlogId,
  onClearEditBlogId,
}) {
  const [view, setView] = useState("list"); // 'list' | 'editor'
  const [listLayout, setListLayout] = useState("cards"); // 'cards' | 'table'
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [editorMode, setEditorMode] = useState("write"); // 'write' | 'preview'
  const [form, setForm] = useState(EMPTY_FORM);
  const [keywordInput, setKeywordInput] = useState("");
  const [autoKeywords, setAutoKeywords] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [smartPasteOpen, setSmartPasteOpen] = useState(false);
  const [panels, setPanels] = useState({
    publishing: false,
    cta: false,
    seo: false,
    advanced: false,
  });
  const [linkMenuOpen, setLinkMenuOpen] = useState(false);
  const [linkUrlInput, setLinkUrlInput] = useState("https://");
  const [linkSearch, setLinkSearch] = useState("");
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [savedRange, setSavedRange] = useState(null);

  const editorRef = useRef(null);
  const fileImportRef = useRef(null);
  const coverUploadRef = useRef(null);
  const inlineImgRef = useRef(null);

  useEffect(() => {
    if (openNewSignal) {
      startNewBlog();
      onClearNewSignal?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openNewSignal]);

  useEffect(() => {
    if (editBlogId && blogs.length > 0) {
      const target = blogs.find((b) => b.id === editBlogId);
      if (target) startEditBlog(target);
      onClearEditBlogId?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editBlogId, blogs]);

  // Keep contentEditable synced when toggling Write <-> Preview or changing article
  useEffect(() => {
    if (view === "editor" && editorMode === "write" && editorRef.current) {
      editorRef.current.innerHTML = form.content || "<p></p>";
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, editorMode, form.id]);

  const cardCls = darkMode
    ? "border-white/10 bg-[#141414] text-white"
    : "border-neutral-200 bg-white text-ink";
  const mutedCls = darkMode ? "text-white/55" : "text-neutral-500";
  const inputCls = darkMode
    ? "border-white/15 bg-[#0A0A0A] text-white placeholder-white/35 focus:border-accent"
    : "border-neutral-300 bg-white text-ink placeholder-neutral-400 focus:border-accent";
  const toolBtn = darkMode
    ? "border-white/10 bg-white/5 text-white/80 hover:border-accent hover:text-accent"
    : "border-neutral-200 bg-white text-ink hover:border-accent hover:text-accentDark";

  const startNewBlog = () => {
    setForm({ ...EMPTY_FORM });
    setEditorMode("write");
    setError("");
    setNotice("");
    setPanels({ publishing: false, cta: false, seo: false, advanced: false });
    setView("editor");
    setTimeout(() => {
      if (editorRef.current) editorRef.current.innerHTML = "<p></p>";
    }, 30);
  };

  const startEditBlog = (post) => {
    const schemaText =
      post.schema_json && Object.keys(post.schema_json).length
        ? JSON.stringify(post.schema_json, null, 2)
        : "";
    setForm({
      id: post.id,
      title: post.title || "",
      slug: post.slug || "",
      status: post.status || (post.published ? "published" : "draft"),
      scheduled_at: post.scheduled_at ? toLocalDateTimeInput(post.scheduled_at) : "",
      category: post.category || "ai-automation",
      excerpt: post.excerpt || "",
      content: post.content || "<p></p>",
      image_url: post.image_url || "",
      image_path: post.image_path || "",
      cover_alt: post.cover_alt || "",
      author: post.author || "Inforag Editorial Team",
      featured: Boolean(post.featured),
      keywords: Array.isArray(post.keywords) ? post.keywords : [],
      faqs: Array.isArray(post.faqs) ? post.faqs : [],
      schema_json_text: schemaText,
      cta: post.cta && typeof post.cta === "object"
        ? {
            heading: post.cta.heading || "",
            text: post.cta.text || "",
            buttonLabel: post.cta.buttonLabel || "Start a project",
            buttonLink: post.cta.buttonLink || "/contact",
          }
        : { heading: "", text: "", buttonLabel: "Start a project", buttonLink: "/contact" },
      meta_title: post.meta_title || "",
      meta_description: post.meta_description || "",
      canonical_url: post.canonical_url || "",
      reading_time_override: post.reading_time_override || "",
      published_at: post.published_at || post.created_at || "",
      updated_at: post.updated_at || "",
    });
    setEditorMode("write");
    setError("");
    setNotice("");
    setView("editor");
    setTimeout(() => {
      if (editorRef.current) editorRef.current.innerHTML = post.content || "<p></p>";
    }, 30);
  };

  const syncEditorHtml = () => {
    if (editorRef.current) {
      setForm((prev) => ({ ...prev, content: editorRef.current.innerHTML }));
    }
  };

  const exec = (cmd, value = null) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, value);
    syncEditorHtml();
  };

  const saveSelection = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) setSavedRange(sel.getRangeAt(0).cloneRange());
  };

  const restoreSelection = () => {
    if (!savedRange) return;
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(savedRange);
  };

  const insertLink = (href) => {
    editorRef.current?.focus();
    restoreSelection();
    if (href) {
      document.execCommand("createLink", false, href);
      syncEditorHtml();
    }
    setLinkMenuOpen(false);
  };

  const insertTable = () => {
    const rows = Number(window.prompt("Rows?", "3")) || 3;
    const cols = Number(window.prompt("Columns?", "3")) || 3;
    const head = `<tr>${Array.from({ length: cols }, (_, i) => `<th>Header ${i + 1}</th>`).join("")}</tr>`;
    const body = Array.from(
      { length: Math.max(1, rows - 1) },
      () => `<tr>${Array.from({ length: cols }, () => "<td>Cell</td>").join("")}</tr>`
    ).join("");
    exec("insertHTML", `<table><thead>${head}</thead><tbody>${body}</tbody></table><p></p>`);
  };

  const insertCodeBlock = () => {
    exec("insertHTML", `<pre><code>// Code snippet here</code></pre><p></p>`);
  };

  const handleCoverUpload = async (file) => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const { publicUrl, storagePath } = await uploadMediaFile(file, form.cover_alt || form.title);
      setForm((prev) => ({ ...prev, image_url: publicUrl, image_path: storagePath }));
      setNotice("Cover image uploaded.");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const handleInlineImageUpload = async (file) => {
    if (!file) return;
    const altInput = window.prompt("SEO Alt text for this image:", file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "));
    const captionInput = window.prompt("Optional image caption (leave blank for none):", "");
    const safeAlt = (altInput || file.name).replace(/"/g, "&quot;");
    const safeCaption = (captionInput || "").trim();
    setBusy(true);
    try {
      const { publicUrl } = await uploadMediaFile(file, safeAlt);
      const figHtml = safeCaption
        ? `<figure><img src="${publicUrl}" alt="${safeAlt}" /><figcaption>${safeCaption}</figcaption></figure><p></p>`
        : `<figure><img src="${publicUrl}" alt="${safeAlt}" /></figure><p></p>`;
      exec("insertHTML", figHtml);
      setNotice("Image inserted into article body.");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const handleImportFile = async (file) => {
    if (!file) return;
    setError("");
    try {
      const imported = await importArticleFile(file);
      setForm((prev) => ({
        ...prev,
        ...imported,
        title: imported.title || prev.title,
        slug: imported.slug || prev.slug || (imported.title ? slugify(imported.title) : ""),
        content: imported.content || prev.content,
      }));
      if (editorRef.current && imported.content) editorRef.current.innerHTML = imported.content;
      setNotice(`Imported ${file.name}.`);
    } catch (e) {
      setError(e.message);
    }
  };

  const fillExample = () => {
    const sampleHtml = `<p>Businesses that automate repetitive workflows gain hours back every week and respond faster to high-intent leads.</p>
<h2>Why AI Automation Matters in 2026</h2>
<p>Modern teams connect CRMs, email follow-ups, and internal reporting so nothing slips through the cracks.</p>
<table><thead><tr><th>Workflow</th><th>Manual Time</th><th>Automated</th></tr></thead><tbody><tr><td>Lead Qualification</td><td>4 hrs/day</td><td>15 min/day</td></tr><tr><td>Invoice Sync</td><td>6 hrs/week</td><td>20 min/week</td></tr></tbody></table>
<h2>Conclusion</h2>
<p>Start with one high-friction bottleneck, measure the time saved, and expand systematically across your operations.</p>`;
    setForm((prev) => ({
      ...prev,
      title: "How AI Workflow Automation Saves 15+ Hours Every Week",
      slug: "how-ai-workflow-automation-saves-hours",
      category: "ai-automation",
      excerpt: "A practical breakdown of how growing teams automate lead routing, CRM updates, and reporting with measurable ROI.",
      keywords: ["AI automation", "workflow automation", "business growth", "CRM automation"],
      content: sampleHtml,
      faqs: [
        { question: "How long does setup take?", answer: "Most focused workflow automations launch within 1 to 2 weeks." },
        { question: "Do we need to replace our CRM?", answer: "No — we connect directly to the tools your team already uses." },
      ],
      cta: {
        heading: "Ready to automate your workflow?",
        text: "Talk with our team about the highest-ROI automation opportunities for your business.",
        buttonLabel: "Book a strategy call",
        buttonLink: "/contact",
      },
    }));
    if (editorRef.current) editorRef.current.innerHTML = sampleHtml;
  };

  const handleAutoOptimize = () => {
    const currentHtml = editorMode === "write" && editorRef.current ? editorRef.current.innerHTML : form.content;
    const opt = autoOptimizeSeo({ ...form, content: currentHtml }, blogs);
    const faqSchema = generateFaqJsonLd(opt.faqs);
    setForm((prev) => ({
      ...opt,
      content: currentHtml,
      schema_json_text: faqSchema ? JSON.stringify(faqSchema, null, 2) : prev.schema_json_text,
    }));
    setNotice("SEO meta title, description, keywords, canonical URL & schema auto-optimized.");
  };

  const handleAutoGenerateKeywords = () => {
    const currentHtml = editorMode === "write" && editorRef.current ? editorRef.current.innerHTML : form.content;
    const generated = generateKeywordsFromArticle({ ...form, content: currentHtml }, blogs, 8);
    if (!generated.length) {
      setError("Add a title or article body first so keywords can be generated.");
      return;
    }
    setError("");
    setForm((prev) => ({ ...prev, keywords: [...new Set([...prev.keywords, ...generated])].slice(0, 10) }));
    setNotice(`Auto-generated ${generated.length} keywords.`);
  };

  const addKeyword = (raw) => {
    const clean = raw.trim();
    if (!clean) return;
    setForm((prev) => ({
      ...prev,
      keywords: [...new Set([...prev.keywords, ...clean.split(",").map((k) => k.trim()).filter(Boolean)])],
    }));
    setKeywordInput("");
  };

  useEffect(() => {
    if (!autoKeywords) return;
    const currentHtml = editorMode === "write" && editorRef.current ? editorRef.current.innerHTML : form.content;
    const generated = generateKeywordsFromArticle({ ...form, content: currentHtml }, blogs, 8);
    if (generated.length) {
      setForm((prev) => ({ ...prev, keywords: [...new Set([...prev.keywords, ...generated])].slice(0, 10) }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoKeywords]);

  const seo = useMemo(() => computeSeoScore(form), [form]);

  // Real per-article analytics aggregated across pageview + ping by (session_id, path)
  const blogMetrics = useMemo(() => {
    const map = new Map();
    const bySessionPath = new Map();
    for (const ev of events) {
      if (!ev.path || !ev.path.startsWith("/blog/")) continue;
      if (ev.event_type !== "pageview" && ev.event_type !== "ping") continue;
      const key = `${ev.session_id || "anon"}::${ev.path}`;
      let rec = bySessionPath.get(key);
      if (!rec) {
        rec = { path: ev.path, views: 0, scroll: 0, durationMs: 0 };
        bySessionPath.set(key, rec);
      }
      if (ev.event_type === "pageview") rec.views += 1;
      if (Number(ev.scroll_depth_pct) > rec.scroll) rec.scroll = Number(ev.scroll_depth_pct);
      if (Number(ev.duration_ms) > rec.durationMs) rec.durationMs = Number(ev.duration_ms);
    }

    for (const b of blogs) {
      const p1 = `/blog/${b.category || "ai-automation"}/${b.slug}`;
      const p2 = `/blog/${b.slug}`;
      let views = 0;
      let scrollSum = 0;
      let scrollCount = 0;
      let durSum = 0;
      let durCount = 0;
      for (const rec of bySessionPath.values()) {
        if (rec.path !== p1 && rec.path !== p2) continue;
        views += rec.views || 1;
        if (rec.scroll > 0) {
          scrollSum += rec.scroll;
          scrollCount += 1;
        }
        if (rec.durationMs > 0) {
          durSum += rec.durationMs;
          durCount += 1;
        }
      }
      map.set(b.id, {
        views,
        avgScroll: scrollCount > 0 ? Math.round(scrollSum / scrollCount) : 0,
        avgTimeSec: durCount > 0 ? Math.round(durSum / durCount / 1000) : 0,
      });
    }
    return map;
  }, [blogs, events]);

  // Auto Internal-Link Suggester: scans article text for matching pages/blogs not yet linked
  const linkSuggestions = useMemo(() => {
    const html = form.content || "";
    const lowerHtml = html.toLowerCase();
    const plain = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").toLowerCase();
    if (plain.trim().length < 25) return [];

    const candidates = [
      ...INTERNAL_LINKS.filter((l) => l.path !== "/" && l.path !== "/blog").map((l) => ({
        label: l.label,
        path: l.path,
        terms: l.label.toLowerCase().split(/[&/,]+/).map((t) => t.trim()).filter((t) => t.length >= 4),
      })),
      ...blogs
        .filter((b) => b.id !== form.id && b.slug && b.title)
        .map((b) => {
          const path = `/blog/${b.category || "ai-automation"}/${b.slug}`;
          const kws = Array.isArray(b.keywords) ? b.keywords.map((k) => String(k).toLowerCase()).filter((k) => k.length >= 4) : [];
          return { label: b.title, path, terms: [...new Set([b.slug.replace(/-/g, " "), ...kws])] };
        }),
    ];

    const matches = [];
    const seen = new Set();
    for (const c of candidates) {
      if (seen.has(c.path)) continue;
      if (lowerHtml.includes(`href="${c.path.toLowerCase()}"`) || lowerHtml.includes(`href='${c.path.toLowerCase()}'`)) {
        continue;
      }
      const hit = c.terms.find((t) => t.length >= 4 && plain.includes(t));
      if (hit) {
        seen.add(c.path);
        matches.push({ label: c.label, path: c.path, matched: hit });
      }
      if (matches.length >= 6) break;
    }
    return matches;
  }, [form.content, form.id, blogs]);

  const schemaValidation = useMemo(() => {
    if (!form.schema_json_text.trim()) return { valid: true, parsed: {} };
    try {
      return { valid: true, parsed: JSON.parse(form.schema_json_text) };
    } catch (e) {
      return { valid: false, error: e.message, parsed: {} };
    }
  }, [form.schema_json_text]);

  const handleSave = async () => {
    setError("");
    setNotice("");
    if (!form.title.trim()) return setError("Article title is required.");
    const finalSlug = form.slug.trim() || slugify(form.title);
    if (!finalSlug) return setError("URL slug is required.");
    if (!form.image_url.trim()) return setError("Upload a cover image or paste an image URL.");
    if (!schemaValidation.valid) return setError(`Invalid JSON-LD schema: ${schemaValidation.error}`);

    let scheduledIso = null;
    if (form.status === "scheduled") {
      if (!form.scheduled_at) {
        return setError("Please pick a future date and time to schedule this blog.");
      }
      const scheduledMs = new Date(form.scheduled_at).getTime();
      if (Number.isNaN(scheduledMs) || scheduledMs <= Date.now()) {
        return setError("Schedule date & time must be in the future. Past dates/times are not allowed.");
      }
      scheduledIso = new Date(scheduledMs).toISOString();
    }

    const htmlContent = editorMode === "write" && editorRef.current ? editorRef.current.innerHTML : form.content;
    setBusy(true);
    try {
      await saveBlogPost(
        {
          ...form,
          slug: finalSlug,
          scheduled_at: scheduledIso,
          content: htmlContent,
          schema_json: schemaValidation.parsed,
        },
        form.id
      );
      await onRefresh();
      setNotice(form.id ? "Article updated." : "Article saved.");
      setView("list");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const filteredBlogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return blogs.filter((b) => {
      const st = b.status || (b.published ? "published" : "draft");
      if (statusFilter !== "all" && st !== statusFilter) return false;
      if (q && !`${b.title} ${b.slug} ${b.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [blogs, statusFilter, search]);

  const toggleQuickPublish = async (post) => {
    const nextStatus = (post.status || (post.published ? "published" : "draft")) === "published" ? "draft" : "published";
    await saveBlogPost({ ...post, status: nextStatus, published: nextStatus === "published" }, post.id);
    await onRefresh();
  };

  const handleDelete = async (post) => {
    if (!window.confirm(`Delete "${post.title}"?`)) return;
    await deleteBlogPost(post.id, post.title);
    await onRefresh();
  };

  // ==================== LIST VIEW (ALL BLOGS) ====================
  if (view === "list") {
    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">All Blogs</h2>
            <p className={`text-xs sm:text-sm ${mutedCls}`}>
              Create, schedule, optimize, and publish rich editorial articles.
            </p>
          </div>
          <button
            type="button"
            onClick={startNewBlog}
            className="inline-flex h-10 w-fit items-center gap-2 rounded-xl bg-accent px-4 text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:bg-accentDark hover:text-white"
          >
            <Plus size={15} strokeWidth={2.5} /> New Blog
          </button>
        </div>

        {notice && (
          <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-500">
            {notice}
          </p>
        )}

        <div className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${cardCls}`}>
          <div className="flex flex-wrap items-center gap-1.5">
            {["all", "published", "draft", "scheduled"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider ${
                  statusFilter === st
                    ? "bg-accent text-ink"
                    : darkMode
                      ? "bg-white/5 text-white/65"
                      : "bg-mist text-neutral-600"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-60">
              <Search size={14} className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 ${mutedCls}`} />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search articles..."
                className={`w-full rounded-full border py-1.5 pl-9 pr-3 text-xs focus:outline-none ${inputCls}`}
              />
            </div>
            <button
              type="button"
              onClick={() => setListLayout(listLayout === "cards" ? "table" : "cards")}
              title="Switch Cards / List view"
              className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl border ${toolBtn}`}
            >
              {listLayout === "cards" ? <List size={14} /> : <LayoutGrid size={14} />}
            </button>
          </div>
        </div>

        {filteredBlogs.length === 0 ? (
          <div className={`rounded-2xl border p-12 text-center text-xs ${cardCls} ${mutedCls}`}>
            No articles found. Click <strong>New Blog</strong> to publish your first article.
          </div>
        ) : listLayout === "cards" ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredBlogs.map((post) => {
              const st = post.status || (post.published ? "published" : "draft");
              return (
                <article key={post.id} className={`flex h-full flex-col overflow-hidden rounded-2xl border ${cardCls}`}>
                  <div className="relative h-44 w-full shrink-0 overflow-hidden bg-ink">
                    {post.image_url && (
                      <img
                        src={post.image_url}
                        alt={post.cover_alt || post.title}
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover object-center"
                      />
                    )}
                    <div className="absolute left-3 top-3 flex items-center gap-1.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          st === "published"
                            ? "bg-emerald-500 text-white"
                            : st === "scheduled"
                              ? "bg-amber-500 text-ink"
                              : "bg-neutral-800 text-white"
                        }`}
                      >
                        {st}
                      </span>
                      {post.featured && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold uppercase text-ink">
                          <Star size={10} fill="currentColor" /> Featured
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-accent">
                        {post.category || "ai-automation"}
                      </p>
                      <h3 className="mt-1 line-clamp-2 text-base font-semibold leading-snug">{post.title}</h3>
                      <p className={`mt-1 truncate text-[11px] ${mutedCls}`}>/blog/{post.slug}</p>
                      {(() => {
                        const m = blogMetrics.get(post.id) || { views: 0, avgScroll: 0, avgTimeSec: 0 };
                        return (
                          <div className="mt-3 flex flex-wrap gap-1.5 text-[10px] font-semibold">
                            <span className={`rounded-full px-2 py-0.5 ${darkMode ? "bg-white/5 text-white/75" : "bg-mist text-ink/75"}`}>
                              {m.views} views
                            </span>
                            <span className={`rounded-full px-2 py-0.5 ${darkMode ? "bg-white/5 text-white/75" : "bg-mist text-ink/75"}`}>
                              {m.avgScroll}% scroll
                            </span>
                            <span className={`rounded-full px-2 py-0.5 ${darkMode ? "bg-white/5 text-white/75" : "bg-mist text-ink/75"}`}>
                              {m.avgTimeSec}s read
                            </span>
                          </div>
                        );
                      })()}
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-inherit pt-3">
                      <button
                        type="button"
                        onClick={() => toggleQuickPublish(post)}
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${toolBtn}`}
                      >
                        {st === "published" ? "Unpublish" : "Publish"}
                      </button>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEditBlog(post)}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${toolBtn}`}
                        >
                          <Edit3 size={12} /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(post)}
                          aria-label="Delete article"
                          className="grid h-7 w-7 place-items-center rounded-lg border border-red-500/30 text-red-500 hover:bg-red-500/10"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className={`overflow-x-auto rounded-2xl border p-4 ${cardCls}`}>
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className={`border-b border-inherit text-[10px] uppercase tracking-wider ${mutedCls}`}>
                <tr>
                  <th className="py-2 pr-3">Title</th>
                  <th className="py-2 pr-3">Category</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 pr-3">Views</th>
                  <th className="py-2 pr-3">Scroll / Time</th>
                  <th className="py-2 pr-3">Slug</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-inherit">
                {filteredBlogs.map((post) => {
                  const st = post.status || (post.published ? "published" : "draft");
                  const m = blogMetrics.get(post.id) || { views: 0, avgScroll: 0, avgTimeSec: 0 };
                  return (
                    <tr key={post.id}>
                      <td className="py-3 pr-3 font-semibold">{post.title}</td>
                      <td className="py-3 pr-3 text-accent">{post.category || "ai-automation"}</td>
                      <td className="py-3 pr-3 uppercase">{st}</td>
                      <td className="py-3 pr-3 font-semibold">{m.views}</td>
                      <td className={`py-3 pr-3 ${mutedCls}`}>{m.avgScroll}% · {m.avgTimeSec}s</td>
                      <td className={`py-3 pr-3 ${mutedCls}`}>/blog/{post.slug}</td>
                      <td className="py-3 text-right">
                        <button type="button" onClick={() => startEditBlog(post)} className="mr-2 font-semibold text-accent">
                          Edit
                        </button>
                        <button type="button" onClick={() => handleDelete(post)} className="font-semibold text-red-500">
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  // ==================== DOCUMENT-STYLE EDITOR ====================
  return (
    <div className="space-y-5 pb-12">
      {/* Sticky Editor Top Bar */}
      <div className={`sticky top-16 z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5 backdrop-blur-md ${cardCls}`}>
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-sm font-semibold sm:text-base">{form.id ? "Edit blog" : "New blog"}</h2>
          <select
            value={form.status}
            onChange={(e) => {
              const nextStatus = e.target.value;
              setForm((prev) => {
                let nextScheduled = prev.scheduled_at;
                if (nextStatus === "scheduled") {
                  const existingMs = prev.scheduled_at ? new Date(prev.scheduled_at).getTime() : 0;
                  if (!existingMs || existingMs <= Date.now()) {
                    nextScheduled = toLocalDateTimeInput(Date.now() + 60 * 60 * 1000);
                  }
                }
                return { ...prev, status: nextStatus, scheduled_at: nextScheduled };
              });
            }}
            className={`rounded-xl border px-3 py-1.5 text-xs font-semibold focus:outline-none ${inputCls}`}
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="scheduled">Scheduled</option>
          </select>
          {form.status === "scheduled" && (
            <div className="inline-flex items-center gap-1.5">
              <Calendar size={14} className="text-accent" />
              <input
                type="datetime-local"
                min={toLocalDateTimeInput(Date.now() + 60 * 1000)}
                value={form.scheduled_at}
                onChange={(e) => {
                  const val = e.target.value;
                  setForm((prev) => ({ ...prev, scheduled_at: val }));
                  if (val && new Date(val).getTime() <= Date.now()) {
                    setError("Schedule date & time must be in the future.");
                  } else {
                    setError("");
                  }
                }}
                className={`rounded-xl border px-2.5 py-1 text-xs focus:outline-none ${inputCls}`}
              />
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className={`inline-flex rounded-xl border p-0.5 ${darkMode ? "border-white/10" : "border-neutral-200"}`}>
            <button
              type="button"
              onClick={() => setEditorMode("write")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                editorMode === "write" ? "bg-accent text-ink" : mutedCls
              }`}
            >
              <Edit3 size={12} /> Write
            </button>
            <button
              type="button"
              onClick={() => {
                syncEditorHtml();
                setEditorMode("preview");
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                editorMode === "preview" ? "bg-accent text-ink" : mutedCls
              }`}
            >
              <Eye size={12} /> Preview
            </button>
          </div>
          <button
            type="button"
            onClick={() => setView("list")}
            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold ${toolBtn}`}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={busy}
            className="rounded-xl bg-accent px-4 py-2 text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:bg-accentDark hover:text-white disabled:opacity-60"
          >
            {busy ? "Saving..." : form.id ? "Update blog" : "Add blog"}
          </button>
        </div>
      </div>

      {error && (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs font-medium text-red-500" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-500">
          {notice}
        </p>
      )}

      {/* LIVE PREVIEW MODE (matches Inforag website BlogArticlePage theme!) */}
      {editorMode === "preview" ? (
        <div className="overflow-hidden rounded-3xl border border-neutral-200 bg-paper text-ink shadow-xl">
          <div className="mx-auto max-w-4xl px-6 py-10 sm:px-10 sm:py-12">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-accent/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-accentDark">
                {BLOG_CATEGORIES.find((c) => c.slug === form.category)?.label || form.category}
              </span>
              <span className="text-xs font-medium text-neutral-500">
                {form.author || "Inforag Editorial Team"} · {estimateReadingTime(form)}
              </span>
            </div>
            <h1 className="mt-4 text-3xl font-medium leading-tight tracking-tight text-ink sm:text-5xl">
              {form.title || "Untitled Article"}
            </h1>
            {form.image_url && (
              <div className="mt-7 overflow-hidden rounded-3xl border border-neutral-200 bg-ink">
                <img
                  src={form.image_url}
                  alt={form.cover_alt || form.title}
                  className="max-h-[460px] w-full object-cover"
                />
              </div>
            )}
            {form.excerpt && (
              <div className="mt-7 rounded-2xl border border-accent/30 bg-mist/70 p-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accentDark">
                  Quick Summary &amp; Key Takeaway
                </p>
                <p className="mt-2 text-sm font-medium leading-relaxed text-ink/90 sm:text-base">{form.excerpt}</p>
              </div>
            )}
            <div className="mt-8">
              <BlogContent content={form.content} rich />
            </div>

            {form.faqs.length > 0 && (
              <div className="mt-12 border-t border-neutral-200 pt-8">
                <h2 className="text-2xl font-medium text-ink">Frequently Asked Questions</h2>
                <div className="mt-5 space-y-3">
                  {form.faqs.map((faq, idx) => (
                    <div key={idx} className="rounded-2xl border border-neutral-200 bg-white p-4">
                      <p className="text-sm font-semibold text-ink">{faq.question}</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">{faq.answer}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {form.cta?.heading && (
              <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-3xl bg-ink p-7 text-white sm:flex-row sm:items-center">
                <div>
                  <h3 className="text-xl font-medium">{form.cta.heading}</h3>
                  <p className="mt-1 text-sm text-white/70">{form.cta.text}</p>
                </div>
                <span className="inline-flex shrink-0 rounded-full bg-accent px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-ink">
                  {form.cta.buttonLabel || "Start a project"}
                </span>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* WRITE MODE */
        <div className="grid gap-6 xl:grid-cols-[1fr_340px] xl:items-start">
          {/* Left Main Document Column */}
          <div className="space-y-5">
            {/* The Article Section */}
            <section className={`space-y-4 rounded-2xl border p-5 ${cardCls}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">The article</h3>
                <div className="flex flex-wrap gap-2">
                  <input
                    ref={fileImportRef}
                    type="file"
                    accept=".html,.htm,.md,.markdown,.txt,.pdf"
                    className="hidden"
                    onChange={(e) => handleImportFile(e.target.files?.[0])}
                  />
                  <button
                    type="button"
                    onClick={() => fileImportRef.current?.click()}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${toolBtn}`}
                  >
                    <FileUp size={13} /> Import .html / .pdf / .md
                  </button>
                  <button
                    type="button"
                    onClick={fillExample}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${toolBtn}`}
                  >
                    <Wand2 size={13} /> Fill Example
                  </button>
                  <button
                    type="button"
                    onClick={() => setSmartPasteOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-accent/40 bg-accent/15 px-3 py-1.5 text-xs font-bold text-accent hover:bg-accent hover:text-ink"
                  >
                    <Sparkles size={13} /> Smart Paste
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold">Title *</label>
                <input
                  value={form.title}
                  onChange={(e) => {
                    const nextTitle = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      title: nextTitle,
                      slug: prev.id ? prev.slug : slugify(nextTitle),
                    }));
                  }}
                  placeholder="Enter a compelling article headline..."
                  className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-base font-medium focus:outline-none ${inputCls}`}
                />
              </div>

              {/* Cover Image */}
              <div className="grid gap-4 md:grid-cols-[1fr_180px]">
                <div className="space-y-2.5">
                  <label className="text-xs font-semibold">Cover Image (upload or URL) *</label>
                  <div className="flex flex-wrap gap-2">
                    <input
                      ref={coverUploadRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleCoverUpload(e.target.files?.[0])}
                    />
                    <button
                      type="button"
                      onClick={() => coverUploadRef.current?.click()}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold ${toolBtn}`}
                    >
                      <ImagePlus size={14} /> Upload File
                    </button>
                    <input
                      value={form.image_url}
                      onChange={(e) => setForm((prev) => ({ ...prev, image_url: e.target.value }))}
                      placeholder="https://..."
                      className={`flex-1 rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
                    />
                  </div>
                  <input
                    value={form.cover_alt}
                    onChange={(e) => setForm((prev) => ({ ...prev, cover_alt: e.target.value }))}
                    placeholder="Cover image alt text (for SEO & accessibility)"
                    className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
                  />
                </div>
                <div className={`relative h-28 w-full shrink-0 overflow-hidden rounded-xl border border-inherit ${darkMode ? "bg-[#0A0A0A]" : "bg-mist"}`}>
                  {form.image_url ? (
                    <img
                      src={form.image_url}
                      alt={form.cover_alt || "Cover preview"}
                      className="absolute inset-0 h-full w-full object-cover object-center"
                    />
                  ) : (
                    <div className={`flex h-full items-center justify-center text-[11px] ${mutedCls}`}>No image</div>
                  )}
                </div>
              </div>

              {/* Keywords */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-semibold">Keywords</label>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleAutoGenerateKeywords}
                      className="inline-flex items-center gap-1 rounded-lg border border-accent/40 bg-accent/10 px-2.5 py-1 text-[11px] font-bold text-accent hover:bg-accent hover:text-ink"
                    >
                      <Wand2 size={11} /> Auto-generate
                    </button>
                    <label className={`inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-medium ${mutedCls}`}>
                      <input
                        type="checkbox"
                        checked={autoKeywords}
                        onChange={(e) => setAutoKeywords(e.target.checked)}
                        className="accent-accent"
                      />
                      Auto-sync keywords
                    </label>
                  </div>
                </div>
                <div className="mt-1.5 flex gap-2">
                  <input
                    value={keywordInput}
                    onChange={(e) => setKeywordInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === ",") {
                        e.preventDefault();
                        addKeyword(keywordInput);
                      }
                    }}
                    placeholder="Add keyword and press Enter..."
                    className={`flex-1 rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
                  />
                  <button
                    type="button"
                    onClick={() => addKeyword(keywordInput)}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold ${toolBtn}`}
                  >
                    Add
                  </button>
                </div>
                {form.keywords.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {form.keywords.map((kw) => (
                      <span
                        key={kw}
                        className="inline-flex items-center gap-1 rounded-full bg-accent/15 px-2.5 py-0.5 text-[11px] font-semibold text-accent"
                      >
                        {kw}
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({ ...prev, keywords: prev.keywords.filter((x) => x !== kw) }))
                          }
                          aria-label={`Remove ${kw}`}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Single Rich-Text Document Editor */}
            <section className={`overflow-hidden rounded-2xl border ${cardCls}`}>
              <div className="border-b border-inherit p-3">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-accent">Article body</p>
                <div className="flex flex-wrap gap-3">
                  {/* STYLES */}
                  <div className="space-y-1">
                    <p className={`text-[9px] font-bold uppercase tracking-wider ${mutedCls}`}>Styles</p>
                    <div className="flex flex-wrap gap-1">
                      <select
                        onChange={(e) => {
                          if (e.target.value) exec("formatBlock", e.target.value);
                          e.target.value = "";
                        }}
                        defaultValue=""
                        className={`h-8 rounded-lg border px-2 text-xs font-semibold focus:outline-none ${inputCls}`}
                      >
                        <option value="" disabled>Block style</option>
                        <option value="P">Paragraph</option>
                        <option value="H1">Heading 1</option>
                        <option value="H2">Heading 2 (section)</option>
                        <option value="H3">Heading 3 (sub-section)</option>
                        <option value="H4">Heading 4</option>
                        <option value="H5">Heading 5</option>
                        <option value="H6">Heading 6</option>
                        <option value="BLOCKQUOTE">Quote</option>
                      </select>
                    </div>
                  </div>

                  {/* TEXT DECORATION */}
                  <div className="space-y-1">
                    <p className={`text-[9px] font-bold uppercase tracking-wider ${mutedCls}`}>Text Decoration</p>
                    <div className="flex flex-wrap gap-1">
                      {[
                        ["bold", Bold, "Bold"],
                        ["italic", Italic, "Italic"],
                        ["underline", Underline, "Underline"],
                        ["strikeThrough", Strikethrough, "Strikethrough"],
                        ["superscript", Superscript, "Superscript"],
                        ["subscript", Subscript, "Subscript"],
                        ["removeFormat", RemoveFormatting, "Clear formatting"],
                      ].map(([cmd, Icon, title]) => (
                        <button
                          key={cmd}
                          type="button"
                          title={title}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            exec(cmd);
                          }}
                          className={`grid h-8 w-8 place-items-center rounded-lg border ${toolBtn}`}
                        >
                          <Icon size={13} />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* ALIGNMENT & PARAGRAPH */}
                  <div className="space-y-1">
                    <p className={`text-[9px] font-bold uppercase tracking-wider ${mutedCls}`}>Alignment &amp; Paragraph</p>
                    <div className="flex flex-wrap gap-1">
                      {[
                        ["justifyLeft", AlignLeft, "Align left"],
                        ["justifyCenter", AlignCenter, "Align center"],
                        ["justifyRight", AlignRight, "Align right"],
                        ["justifyFull", AlignJustify, "Justify"],
                        ["insertUnorderedList", List, "Bullet list"],
                        ["insertOrderedList", ListOrdered, "Numbered list"],
                      ].map(([cmd, Icon, title]) => (
                        <button
                          key={cmd}
                          type="button"
                          title={title}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            exec(cmd);
                          }}
                          className={`grid h-8 w-8 place-items-center rounded-lg border ${toolBtn}`}
                        >
                          <Icon size={13} />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* INSERT */}
                  <div className="space-y-1">
                    <p className={`text-[9px] font-bold uppercase tracking-wider ${mutedCls}`}>Insert</p>
                    <div className="flex flex-wrap gap-1">
                      <input
                        ref={inlineImgRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleInlineImageUpload(e.target.files?.[0])}
                      />
                      <button
                        type="button"
                        title="Upload image into article"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          inlineImgRef.current?.click();
                        }}
                        className={`grid h-8 w-8 place-items-center rounded-lg border ${toolBtn}`}
                      >
                        <ImagePlus size={13} />
                      </button>
                      <button
                        type="button"
                        title="Insert table"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          insertTable();
                        }}
                        className={`grid h-8 w-8 place-items-center rounded-lg border ${toolBtn}`}
                      >
                        <Table2 size={13} />
                      </button>
                      <button
                        type="button"
                        title="Insert code block"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          insertCodeBlock();
                        }}
                        className={`grid h-8 w-8 place-items-center rounded-lg border ${toolBtn}`}
                      >
                        <Code2 size={13} />
                      </button>
                    </div>
                  </div>

                  {/* OBJECTS */}
                  <div className="relative space-y-1">
                    <p className={`text-[9px] font-bold uppercase tracking-wider ${mutedCls}`}>Objects</p>
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        title="Insert link (external or internal page/blog)"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          saveSelection();
                          setEmojiOpen(false);
                          setLinkMenuOpen((v) => !v);
                        }}
                        className={`grid h-8 w-8 place-items-center rounded-lg border ${toolBtn}`}
                      >
                        <Link2 size={13} />
                      </button>
                      <button
                        type="button"
                        title="Insert emoji"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setLinkMenuOpen(false);
                          setEmojiOpen((v) => !v);
                        }}
                        className={`grid h-8 w-8 place-items-center rounded-lg border ${toolBtn}`}
                      >
                        <Smile size={13} />
                      </button>
                    </div>

                    {linkMenuOpen && (
                      <div className={`absolute right-0 top-14 z-20 w-80 rounded-2xl border p-3 shadow-2xl ${cardCls}`}>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-accent">Insert Link</p>
                        <div className="mt-2 flex gap-1.5">
                          <input
                            value={linkUrlInput}
                            onChange={(e) => setLinkUrlInput(e.target.value)}
                            placeholder="https:// or /services/..."
                            className={`flex-1 rounded-lg border px-2 py-1 text-xs focus:outline-none ${inputCls}`}
                          />
                          <button
                            type="button"
                            onClick={() => insertLink(linkUrlInput)}
                            className="rounded-lg bg-accent px-2.5 py-1 text-xs font-bold text-ink"
                          >
                            Apply
                          </button>
                        </div>
                        <input
                          value={linkSearch}
                          onChange={(e) => setLinkSearch(e.target.value)}
                          placeholder="Search site pages or blogs..."
                          className={`mt-2.5 w-full rounded-lg border px-2.5 py-1 text-xs focus:outline-none ${inputCls}`}
                        />
                        <p className={`mt-2 text-[10px] font-bold uppercase ${mutedCls}`}>Internal pages &amp; blogs</p>
                        <div className="mt-1 max-h-40 overflow-y-auto space-y-1">
                          {INTERNAL_LINKS.filter((item) =>
                            !linkSearch.trim() || `${item.label} ${item.path}`.toLowerCase().includes(linkSearch.toLowerCase())
                          ).map((item) => (
                            <button
                              key={item.path}
                              type="button"
                              onClick={() => insertLink(item.path)}
                              className={`block w-full rounded-lg px-2 py-1.5 text-left text-xs ${
                                darkMode ? "hover:bg-white/10" : "hover:bg-mist"
                              }`}
                            >
                              {item.label} <span className={mutedCls}>({item.path})</span>
                            </button>
                          ))}
                          {blogs
                            .filter((b) => !linkSearch.trim() || `${b.title} ${b.slug}`.toLowerCase().includes(linkSearch.toLowerCase()))
                            .slice(0, 12)
                            .map((b) => (
                              <button
                                key={b.id}
                                type="button"
                                onClick={() => insertLink(`/blog/${b.category || "ai-automation"}/${b.slug}`)}
                                className={`block w-full truncate rounded-lg px-2 py-1.5 text-left text-xs ${
                                  darkMode ? "hover:bg-white/10" : "hover:bg-mist"
                                }`}
                              >
                                Blog: {b.title}
                              </button>
                            ))}
                        </div>
                      </div>
                    )}

                    {emojiOpen && (
                      <div className={`absolute right-0 top-14 z-20 grid grid-cols-6 gap-1 rounded-2xl border p-2 shadow-2xl ${cardCls}`}>
                        {EMOJIS.map((em) => (
                          <button
                            key={em}
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              exec("insertText", em);
                              setEmojiOpen(false);
                            }}
                            className="grid h-8 w-8 place-items-center rounded-lg text-base hover:bg-accent/20"
                          >
                            {em}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* REVIEW & TOOLS */}
                  <div className="space-y-1">
                    <p className={`text-[9px] font-bold uppercase tracking-wider ${mutedCls}`}>Review &amp; Tools</p>
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        title="Undo"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          exec("undo");
                        }}
                        className={`grid h-8 w-8 place-items-center rounded-lg border ${toolBtn}`}
                      >
                        <Undo2 size={13} />
                      </button>
                      <button
                        type="button"
                        title="Redo"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          exec("redo");
                        }}
                        className={`grid h-8 w-8 place-items-center rounded-lg border ${toolBtn}`}
                      >
                        <Redo2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                onInput={syncEditorHtml}
                className={`min-h-[380px] p-5 text-sm leading-relaxed focus:outline-none [&_blockquote]:border-l-4 [&_blockquote]:border-accent [&_blockquote]:pl-4 [&_blockquote]:italic [&_figcaption]:mt-1.5 [&_figcaption]:text-center [&_figcaption]:text-[11px] [&_figcaption]:opacity-70 [&_figure]:my-4 [&_figure]:overflow-hidden [&_figure]:rounded-xl [&_h1]:my-3 [&_h1]:text-3xl [&_h1]:font-semibold [&_h2]:my-3 [&_h2]:text-2xl [&_h2]:font-semibold [&_h3]:my-2 [&_h3]:text-lg [&_h3]:font-semibold [&_img]:my-2 [&_img]:max-h-[420px] [&_img]:w-full [&_img]:max-w-full [&_img]:rounded-xl [&_img]:object-cover [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-2 [&_pre]:my-3 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-ink [&_pre]:p-3 [&_pre]:text-xs [&_pre]:text-white [&_table]:my-4 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-neutral-400/40 [&_td]:p-2 [&_th]:border [&_th]:border-neutral-400/40 [&_th]:bg-accent/10 [&_th]:p-2 [&_th]:text-left [&_ul]:list-disc [&_ul]:pl-6`}
              />
              <div className={`flex items-center justify-between border-t border-inherit px-5 py-2.5 text-[11px] ${mutedCls}`}>
                <span>Tip: Any <strong>Heading 2</strong> titled <strong>&quot;Conclusion&quot;</strong> renders as a styled closing band on the live page.</span>
                <span>{seo.words} words</span>
              </div>
              {linkSuggestions.length > 0 && (
                <div className={`border-t border-inherit px-5 py-3 ${darkMode ? "bg-white/[0.02]" : "bg-mist/40"}`}>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-accent">
                    Suggested Internal Links (1-click insert)
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {linkSuggestions.map((s) => (
                      <button
                        key={s.path}
                        type="button"
                        onClick={() => {
                          exec("insertHTML", ` <a href="${s.path}">${s.label}</a> `);
                          setNotice(`Inserted internal link to ${s.path}`);
                        }}
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${toolBtn}`}
                        title={`Matched "${s.matched}" → ${s.path}`}
                      >
                        <Link2 size={11} className="text-accent" />
                        <span className="max-w-[200px] truncate">{s.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Reorderable FAQs Builder */}
            <section className={`rounded-2xl border p-5 ${cardCls}`}>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold">FAQs (auto-generates FAQPage JSON-LD)</h3>
                  <p className={`text-xs ${mutedCls}`}>Reorder or add Q&amp;A pairs for rich search results.</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({ ...prev, faqs: [...prev.faqs, { question: "", answer: "" }] }))
                  }
                  className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold ${toolBtn}`}
                >
                  <Plus size={13} /> Add FAQ
                </button>
              </div>
              {form.faqs.length > 0 && (
                <div className="mt-4 space-y-3">
                  {form.faqs.map((faq, idx) => (
                    <div key={idx} className={`rounded-xl border border-inherit p-3 space-y-2 ${darkMode ? "bg-white/[0.02]" : "bg-mist/50"}`}>
                      <div className="flex items-center gap-2">
                        <input
                          value={faq.question}
                          onChange={(e) => {
                            const next = [...form.faqs];
                            next[idx] = { ...next[idx], question: e.target.value };
                            setForm((prev) => ({ ...prev, faqs: next }));
                          }}
                          placeholder={`Question ${idx + 1}`}
                          className={`flex-1 rounded-lg border px-3 py-1.5 text-xs focus:outline-none ${inputCls}`}
                        />
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => {
                            const next = [...form.faqs];
                            [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                            setForm((prev) => ({ ...prev, faqs: next }));
                          }}
                          className={`grid h-7 w-7 place-items-center rounded-lg border disabled:opacity-30 ${toolBtn}`}
                        >
                          <ArrowUp size={12} />
                        </button>
                        <button
                          type="button"
                          disabled={idx === form.faqs.length - 1}
                          onClick={() => {
                            const next = [...form.faqs];
                            [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                            setForm((prev) => ({ ...prev, faqs: next }));
                          }}
                          className={`grid h-7 w-7 place-items-center rounded-lg border disabled:opacity-30 ${toolBtn}`}
                        >
                          <ArrowDown size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setForm((prev) => ({ ...prev, faqs: prev.faqs.filter((_, i) => i !== idx) }))}
                          className="grid h-7 w-7 place-items-center rounded-lg border border-red-500/30 text-red-500"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={faq.answer}
                        onChange={(e) => {
                          const next = [...form.faqs];
                          next[idx] = { ...next[idx], answer: e.target.value };
                          setForm((prev) => ({ ...prev, faqs: next }));
                        }}
                        placeholder="Answer..."
                        className={`w-full rounded-lg border px-3 py-1.5 text-xs focus:outline-none ${inputCls}`}
                      />
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Add Schema (JSON-LD) */}
            <section className={`rounded-2xl border p-5 ${cardCls}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">Add schema (JSON-LD)</h3>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const schema = generateFaqJsonLd(form.faqs);
                      if (schema) setForm((prev) => ({ ...prev, schema_json_text: JSON.stringify(schema, null, 2) }));
                    }}
                    className={`rounded-xl border px-3 py-1 text-[11px] font-semibold ${toolBtn}`}
                  >
                    Generate from FAQs
                  </button>
                  <span className={`text-[11px] font-bold ${schemaValidation.valid ? "text-emerald-500" : "text-red-500"}`}>
                    {schemaValidation.valid ? "Valid JSON" : "Invalid JSON"}
                  </span>
                </div>
              </div>
              <textarea
                rows={4}
                value={form.schema_json_text}
                onChange={(e) => setForm((prev) => ({ ...prev, schema_json_text: e.target.value }))}
                placeholder='{"@context":"https://schema.org","@type":"Article",...}'
                className={`mt-3 w-full rounded-xl border p-3 font-mono text-xs focus:outline-none ${inputCls}`}
              />
            </section>
          </div>

          {/* Right Side Panel: Live SEO Score + 4 Collapsed-by-default Panels */}
          <aside className="space-y-4">
            {/* Live SEO Score Bar */}
            <div className={`rounded-2xl border p-5 ${cardCls}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold">Live SEO Score</span>
                <span
                  className={`text-lg font-bold ${
                    seo.score >= 80 ? "text-emerald-500" : seo.score >= 50 ? "text-amber-500" : "text-rose-500"
                  }`}
                >
                  {seo.score}/100
                </span>
              </div>
              <div className={`mt-2 h-2.5 overflow-hidden rounded-full ${darkMode ? "bg-white/10" : "bg-neutral-200"}`}>
                <div
                  className={`h-full rounded-full transition-all ${
                    seo.score >= 80 ? "bg-emerald-500" : seo.score >= 50 ? "bg-amber-500" : "bg-rose-500"
                  }`}
                  style={{ width: `${seo.score}%` }}
                />
              </div>
              <button
                type="button"
                onClick={handleAutoOptimize}
                className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold uppercase tracking-wider text-ink hover:bg-accentDark hover:text-white"
              >
                <Sparkles size={13} /> Auto-Optimize SEO
              </button>
              <ul className="mt-3 space-y-1.5 text-[11px]">
                {seo.checks.map((c) => (
                  <li key={c.label} className={`flex items-center gap-2 ${c.ok ? "text-emerald-500" : mutedCls}`}>
                    <CheckCircle2 size={12} className="shrink-0" />
                    <span>{c.label}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 1) Publishing Details */}
            <AccordionPanel
              title="Publishing details"
              subtitle="Category, summary, author, featured"
              open={panels.publishing}
              onToggle={() => setPanels((p) => ({ ...p, publishing: !p.publishing }))}
              darkMode={darkMode}
            >
              <div className="space-y-3 text-xs">
                <div>
                  <label className="font-semibold">Category *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                    className={`mt-1 w-full rounded-xl border px-3 py-2 focus:outline-none ${inputCls}`}
                  >
                    {BLOG_CATEGORIES.filter((c) => c.slug !== "all").map((c) => (
                      <option key={c.slug} value={c.slug}>{c.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-semibold">Summary *</label>
                  <textarea
                    rows={3}
                    value={form.excerpt}
                    onChange={(e) => setForm((prev) => ({ ...prev, excerpt: e.target.value }))}
                    className={`mt-1 w-full rounded-xl border px-3 py-2 focus:outline-none ${inputCls}`}
                  />
                </div>
                <div>
                  <label className="font-semibold">Author</label>
                  <input
                    value={form.author}
                    onChange={(e) => setForm((prev) => ({ ...prev, author: e.target.value }))}
                    className={`mt-1 w-full rounded-xl border px-3 py-2 focus:outline-none ${inputCls}`}
                  />
                </div>
                <label className="flex cursor-pointer items-center gap-2 font-semibold">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm((prev) => ({ ...prev, featured: e.target.checked }))}
                    className="accent-accent"
                  />
                  Mark as Featured article (single featured enforced)
                </label>
              </div>
            </AccordionPanel>

            {/* 2) Call to Action */}
            <AccordionPanel
              title="Call to action"
              subtitle="Optional closing CTA band"
              open={panels.cta}
              onToggle={() => setPanels((p) => ({ ...p, cta: !p.cta }))}
              darkMode={darkMode}
            >
              <div className="space-y-3 text-xs">
                <input
                  value={form.cta?.heading || ""}
                  onChange={(e) => setForm((p) => ({ ...p, cta: { ...p.cta, heading: e.target.value } }))}
                  placeholder="CTA Heading"
                  className={`w-full rounded-xl border px-3 py-2 focus:outline-none ${inputCls}`}
                />
                <input
                  value={form.cta?.text || ""}
                  onChange={(e) => setForm((p) => ({ ...p, cta: { ...p.cta, text: e.target.value } }))}
                  placeholder="Supporting line"
                  className={`w-full rounded-xl border px-3 py-2 focus:outline-none ${inputCls}`}
                />
                <input
                  value={form.cta?.buttonLabel || ""}
                  onChange={(e) => setForm((p) => ({ ...p, cta: { ...p.cta, buttonLabel: e.target.value } }))}
                  placeholder="Button label"
                  className={`w-full rounded-xl border px-3 py-2 focus:outline-none ${inputCls}`}
                />
                <select
                  value={form.cta?.buttonLink || "/contact"}
                  onChange={(e) => setForm((p) => ({ ...p, cta: { ...p.cta, buttonLink: e.target.value } }))}
                  className={`w-full rounded-xl border px-3 py-2 focus:outline-none ${inputCls}`}
                >
                  {INTERNAL_LINKS.map((l) => (
                    <option key={l.path} value={l.path}>{l.label} ({l.path})</option>
                  ))}
                </select>
              </div>
            </AccordionPanel>

            {/* 3) Search Listing */}
            <AccordionPanel
              title="Search listing"
              subtitle="Meta title, description, canonical"
              open={panels.seo}
              onToggle={() => setPanels((p) => ({ ...p, seo: !p.seo }))}
              darkMode={darkMode}
            >
              <div className="space-y-3 text-xs">
                <div>
                  <label className="font-semibold">Meta title</label>
                  <input
                    value={form.meta_title}
                    onChange={(e) => setForm((p) => ({ ...p, meta_title: e.target.value }))}
                    placeholder="50–60 characters"
                    className={`mt-1 w-full rounded-xl border px-3 py-2 focus:outline-none ${inputCls}`}
                  />
                </div>
                <div>
                  <label className="font-semibold">Meta description</label>
                  <textarea
                    rows={3}
                    value={form.meta_description}
                    onChange={(e) => setForm((p) => ({ ...p, meta_description: e.target.value }))}
                    placeholder="140–158 characters"
                    className={`mt-1 w-full rounded-xl border px-3 py-2 focus:outline-none ${inputCls}`}
                  />
                </div>
                <div>
                  <label className="font-semibold">Canonical URL</label>
                  <input
                    value={form.canonical_url}
                    onChange={(e) => setForm((p) => ({ ...p, canonical_url: e.target.value }))}
                    placeholder="https://www.inforag.com/blog/..."
                    className={`mt-1 w-full rounded-xl border px-3 py-2 focus:outline-none ${inputCls}`}
                  />
                </div>
              </div>
            </AccordionPanel>

            {/* 4) Advanced */}
            <AccordionPanel
              title="Advanced"
              subtitle="URL slug, reading time, timestamps"
              open={panels.advanced}
              onToggle={() => setPanels((p) => ({ ...p, advanced: !p.advanced }))}
              darkMode={darkMode}
            >
              <div className="space-y-3 text-xs">
                <div>
                  <label className="font-semibold">Web address (/blog/slug) *</label>
                  <input
                    value={form.slug}
                    onChange={(e) => setForm((p) => ({ ...p, slug: slugify(e.target.value) }))}
                    className={`mt-1 w-full rounded-xl border px-3 py-2 font-mono focus:outline-none ${inputCls}`}
                  />
                </div>
                <div>
                  <label className="font-semibold">Reading time override</label>
                  <input
                    value={form.reading_time_override}
                    onChange={(e) => setForm((p) => ({ ...p, reading_time_override: e.target.value }))}
                    placeholder="e.g. 6 min read"
                    className={`mt-1 w-full rounded-xl border px-3 py-2 focus:outline-none ${inputCls}`}
                  />
                </div>
                {form.published_at && (
                  <p className={mutedCls}>Published on: {new Date(form.published_at).toLocaleString()}</p>
                )}
                {form.updated_at && (
                  <p className={mutedCls}>Last updated: {new Date(form.updated_at).toLocaleString()}</p>
                )}
              </div>
            </AccordionPanel>
          </aside>
        </div>
      )}

      <SmartPasteModal
        open={smartPasteOpen}
        onClose={() => setSmartPasteOpen(false)}
        darkMode={darkMode}
        onApply={(data) => {
          const generatedSchema = data.schema_json
            ? JSON.stringify(data.schema_json, null, 2)
            : data.faqs?.length
              ? JSON.stringify(generateFaqJsonLd(data.faqs), null, 2)
              : "";
          setForm((prev) => ({
            ...prev,
            title: data.title || prev.title,
            slug: data.slug || prev.slug || (data.title ? slugify(data.title) : ""),
            category: data.category || prev.category,
            excerpt: data.excerpt || prev.excerpt,
            image_url: prev.image_url || data.image_url || "",
            cover_alt: prev.cover_alt || data.cover_alt || data.title || "",
            meta_title: data.meta_title || prev.meta_title || (data.title ? data.title.slice(0, 60) : ""),
            meta_description: data.meta_description || prev.meta_description || (data.excerpt ? data.excerpt.slice(0, 158) : ""),
            keywords: data.keywords?.length ? data.keywords : prev.keywords,
            faqs: data.faqs?.length ? data.faqs : prev.faqs,
            cta: data.cta ? { ...prev.cta, ...data.cta } : prev.cta,
            schema_json_text: generatedSchema || prev.schema_json_text,
            content: data.content || prev.content,
          }));
          if (editorRef.current && data.content) {
            editorRef.current.innerHTML = data.content;
          }
          const filled = [
            data.title && "Title",
            data.slug && "Slug",
            data.category && "Category",
            data.excerpt && "Summary",
            data.image_url && "Cover Image",
            data.keywords?.length && `Keywords (${data.keywords.length})`,
            data.content && "Article Body",
            data.faqs?.length && `FAQs (${data.faqs.length})`,
            data.cta && "CTA",
            generatedSchema && "FAQ Schema",
          ].filter(Boolean);
          setError("");
          setNotice(`Smart Paste auto-filled: ${filled.join(", ")}.`);
        }}
      />
    </div>
  );
}
