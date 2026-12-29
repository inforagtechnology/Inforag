import { useMemo, useState } from "react";
import { Eye, EyeOff, Globe, MessageSquare, Plus, Save, Trash2 } from "lucide-react";
import { deleteSitePage, saveSitePage, saveSiteSettings } from "../../lib/adminApi.js";
import { slugify } from "../../lib/blogSeo.js";

const CORE_ROUTES = [
  { label: "Home", path: "/" },
  { label: "Company", path: "/company" },
  { label: "Services", path: "/services" },
  { label: "Works", path: "/works" },
  { label: "Blog", path: "/blog" },
  { label: "Careers", path: "/careers" },
  { label: "Contact Us", path: "/contact" },
];

export default function SitePagesModule({
  darkMode,
  pages = [],
  settings,
  events = [],
  onRefresh,
}) {
  const [sub, setSub] = useState("pages"); // 'pages' | 'visibility' | 'chatbot'
  const [form, setForm] = useState({ id: null, title: "", slug: "", body: "", meta_title: "", meta_description: "", is_visible: true });
  const [newFaqQ, setNewFaqQ] = useState("");
  const [newFaqA, setNewFaqA] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const cardCls = darkMode ? "border-white/10 bg-[#141414] text-white" : "border-neutral-200 bg-white text-ink";
  const mutedCls = darkMode ? "text-white/55" : "text-neutral-500";
  const inputCls = darkMode
    ? "border-white/15 bg-[#0A0A0A] text-white placeholder-white/35 focus:border-accent"
    : "border-neutral-300 bg-white text-ink placeholder-neutral-400 focus:border-accent";

  const visibilityMap = settings?.pageVisibility || {};
  const chatbotFaqs = Array.isArray(settings?.chatbotFaqs) ? settings.chatbotFaqs : [];

  const faqClickCounts = useMemo(() => {
    const map = new Map();
    events
      .filter((e) => e.event_type === "chatbot" && e.last_clicked_cta)
      .forEach((e) => {
        const key = String(e.last_clicked_cta).replace(/^FAQ:\s*/i, "");
        map.set(key, (map.get(key) || 0) + 1);
      });
    return map;
  }, [events]);

  const handleSaveCustomPage = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setError("Page title is required.");
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await saveSitePage(
        {
          title: form.title.trim(),
          slug: slugify(form.slug || form.title),
          is_custom: true,
          is_visible: form.is_visible,
          content: { body: form.body },
          meta_title: form.meta_title,
          meta_description: form.meta_description,
        },
        form.id
      );
      setForm({ id: null, title: "", slug: "", body: "", meta_title: "", meta_description: "", is_visible: true });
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

  const addChatbotFaq = async () => {
    if (!newFaqQ.trim() || !newFaqA.trim()) return;
    setBusy(true);
    try {
      const next = [...chatbotFaqs, { question: newFaqQ.trim(), answer: newFaqA.trim() }];
      await saveSiteSettings({ ...settings, chatbotFaqs: next });
      setNewFaqQ("");
      setNewFaqA("");
      await onRefresh();
      setNotice("Chatbot FAQ added.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const removeChatbotFaq = async (idx) => {
    setBusy(true);
    try {
      const next = chatbotFaqs.filter((_, i) => i !== idx);
      await saveSiteSettings({ ...settings, chatbotFaqs: next });
      await onRefresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Site Page Manager &amp; Chatbot</h2>
        <p className={`text-xs sm:text-sm ${mutedCls}`}>
          Manage navigation visibility, custom dynamic pages (/p/:slug), and live WhatsApp/Chatbot FAQs.
        </p>
      </div>

      <div className={`inline-flex flex-wrap gap-1.5 rounded-2xl border p-1.5 ${cardCls}`}>
        {[
          ["pages", "Custom Pages (/p/:slug)", Globe],
          ["visibility", "Nav Visibility", Eye],
          ["chatbot", "Chatbot FAQs", MessageSquare],
        ].map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSub(id)}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold ${
              sub === id ? "bg-accent text-ink" : mutedCls
            }`}
          >
            <Icon size={14} /> {label}
          </button>
        ))}
      </div>

      {notice && <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-500">{notice}</p>}
      {error && <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-xs text-red-500">{error}</p>}

      {sub === "pages" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form onSubmit={handleSaveCustomPage} className={`space-y-3 rounded-2xl border p-5 lg:col-span-6 ${cardCls}`}>
            <h3 className="text-sm font-semibold">{form.id ? "Edit Custom Page" : "Create Custom Page (/p/:slug)"}</h3>
            <input
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value, slug: p.id ? p.slug : slugify(e.target.value) }))}
              placeholder="Page title *"
              className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
            />
            <input
              value={form.slug}
              onChange={(e) => setForm((p) => ({ ...p, slug: slugify(e.target.value) }))}
              placeholder="url-slug"
              className={`w-full rounded-xl border px-3 py-2 font-mono text-xs focus:outline-none ${inputCls}`}
            />
            <textarea
              rows={6}
              value={form.body}
              onChange={(e) => setForm((p) => ({ ...p, body: e.target.value }))}
              placeholder="HTML or plain content for this custom page..."
              className={`w-full rounded-xl border p-3 text-xs focus:outline-none ${inputCls}`}
            />
            <input
              value={form.meta_title}
              onChange={(e) => setForm((p) => ({ ...p, meta_title: e.target.value }))}
              placeholder="SEO Meta Title"
              className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
            />
            <textarea
              rows={2}
              value={form.meta_description}
              onChange={(e) => setForm((p) => ({ ...p, meta_description: e.target.value }))}
              placeholder="SEO Meta Description"
              className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
            />
            <div className="flex items-center justify-between pt-1">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={form.is_visible}
                  onChange={(e) => setForm((p) => ({ ...p, is_visible: e.target.checked }))}
                  className="accent-accent"
                />
                Visible publicly
              </label>
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-ink hover:bg-accentDark hover:text-white"
              >
                <Save size={13} /> {form.id ? "Update Page" : "Save Page"}
              </button>
            </div>
          </form>

          <div className={`space-y-3 rounded-2xl border p-5 lg:col-span-6 ${cardCls}`}>
            <h3 className="text-sm font-semibold">Live Custom Pages &amp; Preview</h3>
            {pages.length === 0 ? (
              <p className={`text-xs ${mutedCls}`}>No custom pages created yet.</p>
            ) : (
              pages.map((p) => (
                <div key={p.id} className={`flex items-center justify-between gap-2 rounded-xl border border-inherit p-3 ${darkMode ? "bg-white/[0.02]" : "bg-mist/50"}`}>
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
                        setForm({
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

      {sub === "visibility" && (
        <div className={`space-y-3 rounded-2xl border p-5 ${cardCls}`}>
          <h3 className="text-sm font-semibold">Header Navigation Visibility</h3>
          <p className={`text-xs ${mutedCls}`}>Hide or show core pages in the website header without deleting code.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CORE_ROUTES.map((route) => {
              const visible = visibilityMap[route.path] !== false;
              return (
                <div key={route.path} className={`flex items-center justify-between rounded-xl border border-inherit p-3.5 ${darkMode ? "bg-white/[0.02]" : "bg-mist/40"}`}>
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

      {sub === "chatbot" && (
        <div className={`space-y-4 rounded-2xl border p-5 ${cardCls}`}>
          <h3 className="text-sm font-semibold">Floating Widget Chatbot FAQs &amp; Click Analytics</h3>
          <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
            <input
              value={newFaqQ}
              onChange={(e) => setNewFaqQ(e.target.value)}
              placeholder="FAQ Question"
              className={`rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
            />
            <input
              value={newFaqA}
              onChange={(e) => setNewFaqA(e.target.value)}
              placeholder="Quick Answer"
              className={`rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
            />
            <button
              type="button"
              onClick={addChatbotFaq}
              disabled={busy}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-ink"
            >
              <Plus size={13} /> Add
            </button>
          </div>
          <div className="space-y-2.5">
            {chatbotFaqs.length === 0 ? (
              <p className={`text-xs ${mutedCls}`}>No chatbot FAQs configured yet. Add FAQs to turn the floating WhatsApp button into an interactive quick-answer widget.</p>
            ) : (
              chatbotFaqs.map((faq, idx) => (
                <div key={idx} className={`flex items-start justify-between gap-3 rounded-xl border border-inherit p-3.5 ${darkMode ? "bg-white/[0.02]" : "bg-mist/50"}`}>
                  <div>
                    <p className="text-xs font-semibold">
                      {faq.question}{" "}
                      <span className="ml-2 rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-bold text-accent">
                        {faqClickCounts.get(faq.question) || 0} clicks
                      </span>
                    </p>
                    <p className={`mt-1 text-xs ${mutedCls}`}>{faq.answer}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeChatbotFaq(idx)}
                    className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-red-500/30 text-red-500"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
