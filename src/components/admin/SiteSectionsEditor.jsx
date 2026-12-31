import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import { saveSiteSettings } from "../../lib/adminApi.js";
import { FAQS as DEFAULT_FAQS } from "../../data.js";

export const DEFAULT_COMPANY_INTRO = {
  label: "Company",
  sideNote: "Over a decade helping businesses work smarter and grow online.",
  title: "Inforag Technology brings AI automation, digital marketing, and creative under",
  accent: "one roof.",
  body: "For over a decade, we have helped businesses simplify everyday processes and build a stronger online presence with one accountable team.",
};

export const DEFAULT_STAND_OUT = [
  {
    tag: "01 · AI Automation",
    title: "Less repetitive work",
    desc: "Connected AI workflows that help teams spend less time on manual tasks.",
    image: "https://images.unsplash.com/photo-1555066931-bf19f8fd1085?auto=format&fit=crop&w=900&q=85",
  },
  {
    tag: "02 · Collaboration",
    title: "One accountable team",
    desc: "Automation, marketing, and creative working together under one roof.",
    image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=85",
  },
  {
    tag: "03 · Digital Marketing",
    title: "Growth you can understand",
    desc: "Campaigns, content, and reporting aligned with your business goals.",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=85",
  },
  {
    tag: "04 · Brand & Creative",
    title: "A consistent brand",
    desc: "Distinctive identities and creative assets for every channel.",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=85",
  },
  {
    tag: "05 · Websites",
    title: "Pages built to convert",
    desc: "Fast, focused websites that turn campaign traffic into enquiries.",
    image: "https://images.unsplash.com/photo-1529465230221-a0d10e46fcbb?auto=format&fit=crop&w=900&q=85",
  },
  {
    tag: "06 · AI & Automation",
    title: "Workflows that save hours",
    desc: "Practical AI pipelines that remove repetitive manual work.",
    image: "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=900&q=85",
  },
];

export default function SiteSectionsEditor({
  mode, // 'sections' | 'faqs'
  darkMode,
  settings,
  onRefresh,
  onNotice,
  onError,
}) {
  const [companyForm, setCompanyForm] = useState(
    () => ({ ...DEFAULT_COMPANY_INTRO, ...(settings?.companyIntro || {}) })
  );
  const [standOutList, setStandOutList] = useState(() =>
    Array.isArray(settings?.standOut) && settings.standOut.length === 6
      ? settings.standOut
      : DEFAULT_STAND_OUT
  );
  const [activeCardIdx, setActiveCardIdx] = useState(0);

  const [faqs, setFaqs] = useState(() =>
    Array.isArray(settings?.faqs) && settings.faqs.length ? settings.faqs : DEFAULT_FAQS
  );
  const [faqOpenIdx, setFaqOpenIdx] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setCompanyForm({ ...DEFAULT_COMPANY_INTRO, ...(settings?.companyIntro || {}) });
  }, [settings?.companyIntro]);

  useEffect(() => {
    if (Array.isArray(settings?.standOut) && settings.standOut.length === 6) {
      setStandOutList(settings.standOut);
    }
  }, [settings?.standOut]);

  useEffect(() => {
    if (Array.isArray(settings?.faqs) && settings.faqs.length) {
      setFaqs(settings.faqs);
    }
  }, [settings?.faqs]);

  const cardCls = darkMode ? "border-white/10 bg-[#141414] text-white" : "border-neutral-200 bg-white text-ink";
  const mutedCls = darkMode ? "text-white/55" : "text-neutral-500";
  const softBg = darkMode ? "bg-white/5" : "bg-mist/50";
  const inputCls = darkMode
    ? "border-white/15 bg-[#0A0A0A] text-white placeholder-white/35 focus:border-accent"
    : "border-neutral-300 bg-white text-ink placeholder-neutral-400 focus:border-accent";

  const saveCompanyIntro = async (e) => {
    e.preventDefault();
    setBusy(true);
    onError?.("");
    try {
      await saveSiteSettings({ ...settings, companyIntro: companyForm });
      await onRefresh();
      onNotice?.("Company Intro section saved & live on Home page.");
    } catch (err) {
      onError?.(err.message);
    } finally {
      setBusy(false);
    }
  };

  const saveStandOut = async (e) => {
    e.preventDefault();
    setBusy(true);
    onError?.("");
    try {
      await saveSiteSettings({ ...settings, standOut: standOutList });
      await onRefresh();
      onNotice?.("Why We Stand Out cards saved & live on Home page.");
    } catch (err) {
      onError?.(err.message);
    } finally {
      setBusy(false);
    }
  };

  const saveFaqs = async () => {
    const cleaned = faqs.filter((f) => f.q.trim() && f.a.trim());
    if (!cleaned.length) {
      onError?.("Add at least one FAQ with both question and answer.");
      return;
    }
    setBusy(true);
    onError?.("");
    try {
      await saveSiteSettings({ ...settings, faqs: cleaned });
      setFaqs(cleaned);
      await onRefresh();
      onNotice?.(`Saved ${cleaned.length} FAQs — live on Home & Contact pages.`);
    } catch (err) {
      onError?.(err.message);
    } finally {
      setBusy(false);
    }
  };

  const moveFaq = (idx, dir) => {
    const next = [...faqs];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setFaqs(next);
  };

  if (mode === "faqs") {
    return (
      <div className="grid gap-6 xl:grid-cols-12 xl:items-start">
        {/* Editor */}
        <div className={`space-y-4 rounded-2xl border p-5 xl:col-span-7 ${cardCls}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold">FAQs Manager (Home &amp; Contact)</h3>
              <p className={`text-xs ${mutedCls}`}>Add, edit, reorder, or remove frequently asked questions.</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setFaqs([...faqs, { q: "", a: "" }])}
                className="inline-flex items-center gap-1 rounded-xl border border-inherit px-3 py-1.5 text-xs font-semibold hover:border-accent"
              >
                <Plus size={13} /> Add FAQ
              </button>
              <button
                type="button"
                onClick={() => setFaqs(DEFAULT_FAQS)}
                className={`inline-flex items-center gap-1 rounded-xl border border-inherit px-3 py-1.5 text-xs font-semibold hover:border-accent ${mutedCls}`}
              >
                <RotateCcw size={12} /> Defaults
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {faqs.map((f, i) => (
              <div key={i} className={`space-y-2 rounded-xl border border-inherit p-3.5 ${softBg}`}>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-accent">{String(i + 1).padStart(2, "0")}</span>
                  <input
                    value={f.q}
                    onChange={(e) => {
                      const next = [...faqs];
                      next[i] = { ...next[i], q: e.target.value };
                      setFaqs(next);
                    }}
                    placeholder="Question..."
                    className={`flex-1 rounded-lg border px-3 py-1.5 text-xs font-semibold focus:outline-none ${inputCls}`}
                  />
                  <button
                    type="button"
                    disabled={i === 0}
                    onClick={() => moveFaq(i, -1)}
                    className="grid h-7 w-7 place-items-center rounded-lg border border-inherit disabled:opacity-30"
                    title="Move up"
                  >
                    <ArrowUp size={12} />
                  </button>
                  <button
                    type="button"
                    disabled={i === faqs.length - 1}
                    onClick={() => moveFaq(i, 1)}
                    className="grid h-7 w-7 place-items-center rounded-lg border border-inherit disabled:opacity-30"
                    title="Move down"
                  >
                    <ArrowDown size={12} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setFaqs(faqs.filter((_, idx) => idx !== i))}
                    className="grid h-7 w-7 place-items-center rounded-lg border border-red-500/30 text-red-500"
                    title="Delete FAQ"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={f.a}
                  onChange={(e) => {
                    const next = [...faqs];
                    next[i] = { ...next[i], a: e.target.value };
                    setFaqs(next);
                  }}
                  placeholder="Answer..."
                  className={`w-full rounded-lg border px-3 py-1.5 text-xs focus:outline-none ${inputCls}`}
                />
              </div>
            ))}
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={saveFaqs}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-accent px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-ink hover:bg-accentDark hover:text-white disabled:opacity-60"
          >
            <Save size={14} /> {busy ? "Saving..." : "Save & Publish FAQs"}
          </button>
        </div>

        {/* Live Accordion Preview */}
        <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-mist p-6 text-ink xl:col-span-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-accentDark">Live Preview · FAQ Section</p>
          <h3 className="mt-2 text-2xl font-medium tracking-tight">Frequently asked questions.</h3>
          <div className="mt-5 divide-y divide-neutral-300 border-y border-neutral-300">
            {faqs.map((f, i) => {
              const open = faqOpenIdx === i;
              return (
                <div key={i}>
                  <button
                    type="button"
                    onClick={() => setFaqOpenIdx(open ? -1 : i)}
                    className="flex w-full items-center gap-3 py-3.5 text-left"
                  >
                    <span className="text-xs font-medium text-accentDark">{String(i + 1).padStart(2, "0")}</span>
                    <span className="flex-1 text-sm font-medium">{f.q || "Question..."}</span>
                    <Plus size={14} className={`transition-transform ${open ? "rotate-45" : ""}`} />
                  </button>
                  {open && (
                    <p className="pb-3.5 pl-7 text-xs leading-relaxed text-neutral-600">{f.a || "Answer..."}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  const activeCard = standOutList[activeCardIdx] || standOutList[0];

  return (
    <div className="space-y-8">
      {/* 1) COMPANY INTRO SECTION */}
      <div className="grid gap-6 xl:grid-cols-12 xl:items-start">
        <form onSubmit={saveCompanyIntro} className={`space-y-3.5 rounded-2xl border p-5 xl:col-span-6 ${cardCls}`}>
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold">Home · Company Intro Section</h3>
              <p className={`text-[11px] ${mutedCls}`}>Updates the white intro band directly below the Hero.</p>
            </div>
            <button
              type="button"
              onClick={() => setCompanyForm(DEFAULT_COMPANY_INTRO)}
              className={`inline-flex items-center gap-1 rounded-lg border border-inherit px-2.5 py-1 text-[11px] font-semibold hover:border-accent ${mutedCls}`}
            >
              <RotateCcw size={11} /> Default
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              value={companyForm.label}
              onChange={(e) => setCompanyForm((p) => ({ ...p, label: e.target.value }))}
              placeholder="Section Label"
              className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
            />
            <input
              value={companyForm.accent}
              onChange={(e) => setCompanyForm((p) => ({ ...p, accent: e.target.value }))}
              placeholder="Accent Phrase (orange)"
              className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
            />
          </div>
          <input
            value={companyForm.sideNote}
            onChange={(e) => setCompanyForm((p) => ({ ...p, sideNote: e.target.value }))}
            placeholder="Left side short note"
            className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
          />
          <textarea
            rows={2}
            value={companyForm.title}
            onChange={(e) => setCompanyForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="Main headline"
            className={`w-full rounded-xl border p-3 text-xs focus:outline-none ${inputCls}`}
          />
          <textarea
            rows={3}
            value={companyForm.body}
            onChange={(e) => setCompanyForm((p) => ({ ...p, body: e.target.value }))}
            placeholder="Supporting paragraph"
            className={`w-full rounded-xl border p-3 text-xs focus:outline-none ${inputCls}`}
          />
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-ink hover:bg-accentDark hover:text-white disabled:opacity-60"
          >
            <Save size={14} /> {busy ? "Saving..." : "Save Company Intro"}
          </button>
        </form>

        {/* Live Light Preview of Company Section */}
        <div className="rounded-2xl border border-neutral-200 bg-paper p-6 text-ink shadow-sm xl:col-span-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-accentDark">Live Preview · Company Intro</p>
          <div className="mt-4 grid gap-6 sm:grid-cols-[140px_1fr]">
            <div>
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                {companyForm.label}
              </p>
              <p className="mt-2 text-[11px] leading-relaxed text-neutral-500">{companyForm.sideNote}</p>
            </div>
            <div>
              <h3 className="text-xl font-medium leading-snug tracking-tight sm:text-2xl">
                {companyForm.title}{" "}
                <span className="border-b-2 border-accent text-accent">{companyForm.accent}</span>
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-neutral-600">{companyForm.body}</p>
            </div>
          </div>
        </div>
      </div>

      {/* 2) WHY WE STAND OUT (6 PILLAR CARDS) */}
      <div className="grid gap-6 xl:grid-cols-12 xl:items-start">
        <form onSubmit={saveStandOut} className={`space-y-4 rounded-2xl border p-5 xl:col-span-7 ${cardCls}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold">Home · Why We Stand Out Cards (6)</h3>
              <p className={`text-[11px] ${mutedCls}`}>Select a card below to edit its tag, title, description, and image URL.</p>
            </div>
            <button
              type="button"
              onClick={() => setStandOutList(DEFAULT_STAND_OUT)}
              className={`inline-flex items-center gap-1 rounded-lg border border-inherit px-2.5 py-1 text-[11px] font-semibold hover:border-accent ${mutedCls}`}
            >
              <RotateCcw size={11} /> Defaults
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {standOutList.map((card, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setActiveCardIdx(i)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                  activeCardIdx === i ? "bg-accent text-ink" : softBg
                }`}
              >
                Card 0{i + 1}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            <input
              value={activeCard.tag}
              onChange={(e) => {
                const next = [...standOutList];
                next[activeCardIdx] = { ...next[activeCardIdx], tag: e.target.value };
                setStandOutList(next);
              }}
              placeholder="Card Tag (e.g. 01 · AI Automation)"
              className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
            />
            <input
              value={activeCard.title}
              onChange={(e) => {
                const next = [...standOutList];
                next[activeCardIdx] = { ...next[activeCardIdx], title: e.target.value };
                setStandOutList(next);
              }}
              placeholder="Card Title"
              className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
            />
            <textarea
              rows={2}
              value={activeCard.desc}
              onChange={(e) => {
                const next = [...standOutList];
                next[activeCardIdx] = { ...next[activeCardIdx], desc: e.target.value };
                setStandOutList(next);
              }}
              placeholder="Card Description"
              className={`w-full rounded-xl border p-3 text-xs focus:outline-none ${inputCls}`}
            />
            <input
              value={activeCard.image}
              onChange={(e) => {
                const next = [...standOutList];
                next[activeCardIdx] = { ...next[activeCardIdx], image: e.target.value };
                setStandOutList(next);
              }}
              placeholder="Image URL (https://...)"
              className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-ink hover:bg-accentDark hover:text-white disabled:opacity-60"
          >
            <Save size={14} /> {busy ? "Saving..." : "Save Stand Out Cards"}
          </button>
        </form>

        {/* Live Dark Card Preview */}
        <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-ink p-6 text-white xl:col-span-5">
          <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
            Live Preview · Card 0{activeCardIdx + 1}
          </p>
          <div className="w-full max-w-[260px] overflow-hidden rounded-2xl border border-white/15 bg-neutral-900 shadow-2xl">
            <div className="relative aspect-[4/3] overflow-hidden bg-black">
              {activeCard.image && (
                <img src={activeCard.image} alt={activeCard.title} className="h-full w-full object-cover brightness-[0.88]" />
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/15 to-transparent" />
              <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-ink/80 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent">
                {activeCard.tag}
              </span>
            </div>
            <div className="p-4">
              <p className="text-sm font-semibold leading-snug text-white">{activeCard.title}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-white/60">{activeCard.desc}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
