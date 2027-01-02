import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ClipboardPaste, Copy, Sparkles, X } from "lucide-react";
import { GPT_BLOG_PROMPT, parseSmartPaste } from "../../lib/blogSeo.js";

export default function SmartPasteModal({ open, onClose, onApply, darkMode }) {
  const [rawText, setRawText] = useState("");
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const parsed = useMemo(() => parseSmartPaste(rawText), [rawText]);

  if (!open) return null;

  const panelCls = darkMode
    ? "border-white/15 bg-[#141414] text-white"
    : "border-neutral-200 bg-white text-ink";
  const mutedCls = darkMode ? "text-white/55" : "text-neutral-500";
  const softBg = darkMode ? "bg-white/5 border-white/10" : "bg-mist/70 border-neutral-200";
  const areaCls = darkMode
    ? "border-white/15 bg-[#0A0A0A] text-white placeholder-white/35 focus:border-accent"
    : "border-neutral-300 bg-mist/40 text-ink placeholder-neutral-400 focus:border-accent focus:bg-white";

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(GPT_BLOG_PROMPT);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2000);
    } catch {
      // ignore
    }
  };

  const pasteClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) setRawText(text);
    } catch {
      // ignore
    }
  };

  const d = parsed.data || {};

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Smart Paste and Auto-Fill"
    >
      <div className={`flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border shadow-2xl ${panelCls}`}>
        <div className="flex items-center justify-between border-b border-inherit px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent/15 text-accent">
              <Sparkles size={18} />
            </span>
            <div>
              <h2 className="text-base font-semibold">Smart Paste &amp; Auto-Fill</h2>
              <p className={`text-xs ${mutedCls}`}>
                Best accuracy: use <strong>Copy Exact GPT Prompt</strong> (tag-delimited format — zero JSON escaping errors with HTML &amp; images).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="grid h-9 w-9 place-items-center rounded-xl border border-inherit hover:border-accent"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={pasteClipboard}
                className="inline-flex items-center gap-1.5 rounded-xl border border-inherit px-3 py-1.5 text-xs font-semibold hover:border-accent hover:text-accent"
              >
                <ClipboardPaste size={13} /> Paste from Clipboard
              </button>
              <button
                type="button"
                onClick={copyPrompt}
                className="inline-flex items-center gap-1.5 rounded-xl border border-accent/40 bg-accent/10 px-3 py-1.5 text-xs font-semibold text-accent hover:bg-accent hover:text-ink"
              >
                {copiedPrompt ? <Check size={13} /> : <Copy size={13} />}
                {copiedPrompt ? "Tag Prompt Copied!" : "Copy Exact GPT Prompt"}
              </button>
            </div>

            {parsed.detected.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {parsed.mode && parsed.mode !== "empty" && (
                  <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-500">
                    {parsed.mode === "tags"
                      ? "Tagged Format"
                      : parsed.mode === "json"
                        ? "Exact JSON"
                        : parsed.mode === "json-repaired"
                          ? "Repaired JSON"
                          : parsed.mode === "html"
                            ? "Clean HTML"
                            : "Markdown"}
                  </span>
                )}
                {parsed.detected.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-500"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          <textarea
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            rows={9}
            placeholder='Paste output from "Copy Exact GPT Prompt" (===TITLE=== ... ===CONTENT=== ... ===END===), JSON, HTML, or Markdown...'
            className={`w-full rounded-2xl border p-4 font-mono text-xs leading-relaxed focus:outline-none ${areaCls}`}
          />

          {/* Live Extracted Fields Preview so user verifies NOTHING is jumbled before applying */}
          {parsed.detected.length > 0 && (
            <div className={`space-y-2 rounded-2xl border p-4 text-xs ${softBg}`}>
              <p className="text-[10px] font-bold uppercase tracking-widest text-accent">
                Detected Preview (will fill cleanly)
              </p>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {d.title && (
                  <p className="truncate"><strong>Title:</strong> {d.title}</p>
                )}
                {d.category && (
                  <p className="truncate"><strong>Category:</strong> {d.category}</p>
                )}
                {d.slug && (
                  <p className="truncate font-mono text-[11px]"><strong>Slug:</strong> /blog/{d.slug}</p>
                )}
                {d.keywords?.length > 0 && (
                  <p className="truncate"><strong>Keywords:</strong> {d.keywords.length} tags</p>
                )}
                {d.excerpt && (
                  <p className="truncate sm:col-span-2"><strong>Summary:</strong> {d.excerpt}</p>
                )}
                {d.faqs?.length > 0 && (
                  <p><strong>FAQs:</strong> {d.faqs.length} Q&amp;A pairs (+ FAQPage JSON-LD)</p>
                )}
                {d.cta?.heading && (
                  <p className="truncate"><strong>CTA:</strong> {d.cta.heading}</p>
                )}
                {d.image_url && (
                  <div className="flex items-center gap-2.5 sm:col-span-2">
                    <img
                      src={d.image_url}
                      alt={d.cover_alt || "Detected cover"}
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                      className="h-12 w-20 shrink-0 rounded-lg border border-inherit object-cover"
                    />
                    <p className="truncate text-[11px]">
                      <strong>Cover / First Image:</strong> {d.image_url}
                      {parsed.imageCount > 1 ? ` (+${parsed.imageCount - 1} more in body)` : ""}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-inherit px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-inherit px-4 py-2 text-xs font-semibold hover:border-accent"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!parsed.detected.length}
            onClick={() => {
              onApply(parsed.data);
              setRawText("");
              onClose();
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2 text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:bg-accentDark hover:text-white disabled:opacity-40"
          >
            <Sparkles size={14} /> Apply to Article
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
