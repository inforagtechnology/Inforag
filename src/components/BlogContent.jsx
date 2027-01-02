import React from "react";
import { Link } from "react-router-dom";

const BLOCK_TAGS = new Set([
  "ADDRESS",
  "ARTICLE",
  "BLOCKQUOTE",
  "DD",
  "DIV",
  "DL",
  "DT",
  "H1",
  "H2",
  "H3",
  "H4",
  "H5",
  "H6",
  "LI",
  "OL",
  "P",
  "PRE",
  "SECTION",
  "UL",
]);

const OMIT_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "SVG", "IFRAME", "OBJECT", "EMBED"]);

function appendText(node, parts) {
  if (node.nodeType === 3) {
    parts.push(node.nodeValue);
    return;
  }
  if (node.nodeType !== 1 || OMIT_TAGS.has(node.tagName)) return;

  const isBlock = BLOCK_TAGS.has(node.tagName);
  if (isBlock) parts.push("\n");
  if (node.tagName === "BR") parts.push("\n");
  else node.childNodes.forEach((child) => appendText(child, parts));
  if (isBlock) parts.push("\n");
}

export function htmlToText(value) {
  const parsed = new DOMParser().parseFromString(String(value || ""), "text/html");
  const parts = [];
  parsed.body.childNodes.forEach((node) => appendText(node, parts));

  return parts
    .join("")
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function slugifyHeading(text, index) {
  const base = String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return base ? `${base}-${index}` : `section-${index}`;
}

function hasHtmlTags(value) {
  return /<(p|h[1-6]|ul|ol|li|table|thead|tbody|tr|th|td|blockquote|strong|em|b|i|u|s|del|sup|sub|a|br|hr|pre|code|div|section|article|img|figure|figcaption|span)\b/i.test(
    String(value || "")
  );
}

/**
 * Extracts heading items (`id`, `text`, `level`) for the Table of Contents.
 */
export function extractHeadings(content) {
  const raw = String(content || "").trim();
  if (!raw) return [];

  if (hasHtmlTags(raw)) {
    const doc = new DOMParser().parseFromString(raw, "text/html");
    const items = [];
    doc.body.querySelectorAll("h1, h2, h3").forEach((el, idx) => {
      const text = (el.textContent || "").trim();
      if (!text) return;
      items.push({
        id: slugifyHeading(text, idx),
        text,
        level: el.tagName === "H3" ? 3 : 2,
      });
    });
    return items;
  }

  // Fallback: detect Markdown headings (`## `, `### `) in plain text
  const items = [];
  raw.split(/\n+/).forEach((line, idx) => {
    const match = line.trim().match(/^(#{2,3})\s+(.+)$/);
    if (match) {
      const text = match[2].trim();
      items.push({
        id: slugifyHeading(text, idx),
        text,
        level: match[1].length,
      });
    }
  });
  return items;
}

function sanitizeHref(href) {
  if (!href) return undefined;
  const trimmed = href.trim();
  if (/^(https?:|mailto:|tel:|\/|#)/i.test(trimmed)) return trimmed;
  return undefined;
}

function renderDomNode(node, key, headingCounter) {
  if (node.nodeType === 3) {
    return node.nodeValue;
  }
  if (node.nodeType !== 1 || OMIT_TAGS.has(node.tagName)) {
    return null;
  }

  const tag = node.tagName.toLowerCase();
  const children = Array.from(node.childNodes)
    .map((child, i) => renderDomNode(child, `${key}-${i}`, headingCounter))
    .filter((c) => c !== null && c !== undefined && c !== "");

  switch (tag) {
    case "br":
      return <br key={key} />;
    case "hr":
      return <hr key={key} className="my-10 border-neutral-200" />;
    case "h1":
    case "h2": {
      const headingText = (node.textContent || "").trim();
      const id = slugifyHeading(headingText, headingCounter.current++);
      if (headingText.toLowerCase() === "conclusion") {
        return (
          <div
            key={key}
            id={id}
            className="mt-12 scroll-mt-28 rounded-3xl border border-accent/30 bg-ink px-6 py-5 text-white shadow-lg"
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-accent">
              Key Wrap-Up
            </p>
            <h2 className="mt-1 text-2xl font-medium tracking-tight text-white sm:text-3xl">
              {children}
            </h2>
          </div>
        );
      }
      return (
        <h2
          key={key}
          id={id}
          className="mt-12 scroll-mt-28 flex items-center gap-3 border-b border-neutral-200 pb-3 text-2xl font-medium tracking-tight text-ink sm:text-3xl"
        >
          <span className="h-6 w-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
          <span>{children}</span>
        </h2>
      );
    }
    case "h3": {
      const id = slugifyHeading(node.textContent || "", headingCounter.current++);
      return (
        <h3
          key={key}
          id={id}
          className="mt-8 scroll-mt-28 text-xl font-semibold tracking-tight text-ink sm:text-2xl"
        >
          {children}
        </h3>
      );
    }
    case "h4":
    case "h5":
    case "h6":
      return (
        <h4 key={key} className="mt-6 text-lg font-semibold text-ink">
          {children}
        </h4>
      );
    case "p":
      if (!children.length) return null;
      return (
        <p key={key} className="mt-5 text-base leading-[1.85] text-neutral-700 sm:text-[17px]">
          {children}
        </p>
      );
    case "strong":
    case "b":
      return (
        <strong key={key} className="font-semibold text-ink">
          {children}
        </strong>
      );
    case "em":
    case "i":
      return (
        <em key={key} className="italic text-ink/90">
          {children}
        </em>
      );
    case "a": {
      const safeHref = sanitizeHref(node.getAttribute("href"));
      if (!safeHref) return <span key={key}>{children}</span>;
      const isInternal = safeHref.startsWith("/") && !safeHref.startsWith("//");
      const linkCls =
        "font-medium text-accentDark underline decoration-accent/60 underline-offset-4 transition-colors hover:text-ink hover:decoration-ink";
      if (isInternal) {
        return (
          <Link key={key} to={safeHref} className={linkCls}>
            {children}
          </Link>
        );
      }
      return (
        <a
          key={key}
          href={safeHref}
          target="_blank"
          rel="noreferrer noopener"
          className={linkCls}
        >
          {children}
        </a>
      );
    }
    case "u":
      return (
        <u key={key} className="underline decoration-accent/60 underline-offset-4">
          {children}
        </u>
      );
    case "s":
    case "del":
      return (
        <s key={key} className="line-through text-neutral-500">
          {children}
        </s>
      );
    case "sup":
      return <sup key={key}>{children}</sup>;
    case "sub":
      return <sub key={key}>{children}</sub>;
    case "img": {
      const rawSrc = (
        node.getAttribute("src") ||
        node.getAttribute("data-src") ||
        node.getAttribute("data-lazy-src") ||
        ""
      ).trim();
      const safeSrc = sanitizeHref(rawSrc);
      if (!safeSrc) return null;
      const alt = (node.getAttribute("alt") || "").trim();
      return (
        <img
          key={key}
          src={safeSrc}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={(e) => {
            const fig = e.currentTarget.closest("figure");
            if (fig) fig.style.display = "none";
            else e.currentTarget.style.display = "none";
          }}
          className="my-8 block h-auto max-h-[540px] w-full max-w-full rounded-3xl border border-neutral-200 bg-mist object-cover shadow-sm"
        />
      );
    }
    case "figure":
      return (
        <figure
          key={key}
          className="my-8 overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm [&_img]:my-0 [&_img]:max-h-[540px] [&_img]:w-full [&_img]:rounded-none [&_img]:border-0 [&_img]:object-cover [&_img]:shadow-none"
        >
          {children}
        </figure>
      );
    case "figcaption":
      return (
        <figcaption
          key={key}
          className="border-t border-neutral-100 bg-mist/60 px-4 py-2.5 text-center text-xs font-medium text-neutral-500"
        >
          {children}
        </figcaption>
      );
    case "ul":
      return (
        <ul
          key={key}
          className="mt-5 list-disc space-y-2.5 pl-6 text-base leading-relaxed text-neutral-700 marker:text-accentDark sm:text-[17px]"
        >
          {children}
        </ul>
      );
    case "ol":
      return (
        <ol
          key={key}
          className="mt-5 list-decimal space-y-2.5 pl-6 text-base leading-relaxed text-neutral-700 marker:font-semibold marker:text-accentDark sm:text-[17px]"
        >
          {children}
        </ol>
      );
    case "li":
      return (
        <li key={key} className="pl-1">
          {children}
        </li>
      );
    case "blockquote":
      return (
        <blockquote
          key={key}
          className="my-8 rounded-2xl border-l-4 border-accent bg-mist/70 px-6 py-5 text-lg font-medium leading-relaxed text-ink/90"
        >
          {children}
        </blockquote>
      );
    case "code":
      return (
        <code key={key} className="rounded-md bg-mist px-1.5 py-0.5 font-mono text-[0.9em] text-ink">
          {children}
        </code>
      );
    case "pre":
      return (
        <pre
          key={key}
          className="my-6 overflow-x-auto rounded-2xl border border-white/10 bg-ink p-5 font-mono text-sm leading-relaxed text-white/90"
        >
          {children}
        </pre>
      );
    case "table":
      return (
        <div
          key={key}
          className="my-8 overflow-x-auto rounded-2xl border border-neutral-200 bg-white shadow-sm"
        >
          <table className="w-full min-w-[520px] border-collapse text-left text-sm sm:text-base">
            {children}
          </table>
        </div>
      );
    case "thead":
      return (
        <thead key={key} className="bg-ink text-xs font-bold uppercase tracking-wider text-white">
          {children}
        </thead>
      );
    case "tbody":
      return (
        <tbody key={key} className="divide-y divide-neutral-200">
          {children}
        </tbody>
      );
    case "tr":
      return (
        <tr key={key} className="transition-colors hover:bg-mist/60">
          {children}
        </tr>
      );
    case "th":
      return (
        <th key={key} className="px-5 py-3.5 font-semibold">
          {children}
        </th>
      );
    case "td":
      return (
        <td key={key} className="px-5 py-3.5 text-neutral-700">
          {children}
        </td>
      );
    default:
      return <React.Fragment key={key}>{children}</React.Fragment>;
  }
}

function renderMarkdownOrPlain(text) {
  const blocks = String(text || "")
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  let headingIdx = 0;

  return blocks.map((block, bIdx) => {
    const lines = block.split("\n").map((l) => l.trimEnd());

    // Markdown table detection
    if (lines.length >= 2 && lines[0].includes("|") && /^\|?[\s:-]+\|/.test(lines[1])) {
      const parseRow = (row) =>
        row
          .replace(/^\|/, "")
          .replace(/\|$/, "")
          .split("|")
          .map((c) => c.trim());
      const headers = parseRow(lines[0]);
      const rows = lines.slice(2).map(parseRow);
      return (
        <div
          key={`tbl-${bIdx}`}
          className="my-8 overflow-x-auto rounded-2xl border border-neutral-200 bg-white shadow-sm"
        >
          <table className="w-full min-w-[520px] border-collapse text-left text-sm sm:text-base">
            <thead className="bg-ink text-xs font-bold uppercase tracking-wider text-white">
              <tr>
                {headers.map((h, hi) => (
                  <th key={hi} className="px-5 py-3.5 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {rows.map((r, ri) => (
                <tr key={ri} className="transition-colors hover:bg-mist/60">
                  {r.map((cell, ci) => (
                    <td key={ci} className="px-5 py-3.5 text-neutral-700">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    // Markdown image block: ![alt](https://...)
    const imgMatch = block.match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/);
    if (imgMatch) {
      const safeSrc = sanitizeHref(imgMatch[2]);
      if (!safeSrc) return null;
      return (
        <figure
          key={`img-${bIdx}`}
          className="my-8 overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm"
        >
          <img
            src={safeSrc}
            alt={imgMatch[1] || ""}
            loading="lazy"
            decoding="async"
            onError={(e) => {
              const fig = e.currentTarget.closest("figure");
              if (fig) fig.style.display = "none";
            }}
            className="block h-auto max-h-[540px] w-full max-w-full object-cover"
          />
          {imgMatch[3] && (
            <figcaption className="border-t border-neutral-100 bg-mist/60 px-4 py-2.5 text-center text-xs font-medium text-neutral-500">
              {imgMatch[3]}
            </figcaption>
          )}
        </figure>
      );
    }

    // Markdown heading
    const hMatch = block.match(/^(#{2,3})\s+(.+)$/);
    if (hMatch) {
      const title = hMatch[2].trim();
      const id = slugifyHeading(title, headingIdx++);
      if (hMatch[1].length === 2) {
        return (
          <h2
            key={`h2-${bIdx}`}
            id={id}
            className="mt-12 scroll-mt-28 flex items-center gap-3 border-b border-neutral-200 pb-3 text-2xl font-medium tracking-tight text-ink sm:text-3xl"
          >
            <span className="h-6 w-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
            <span>{title}</span>
          </h2>
        );
      }
      return (
        <h3
          key={`h3-${bIdx}`}
          id={id}
          className="mt-8 scroll-mt-28 text-xl font-semibold tracking-tight text-ink sm:text-2xl"
        >
          {title}
        </h3>
      );
    }

    // Bullet list
    if (lines.every((l) => /^[-*•]\s+/.test(l.trim()))) {
      return (
        <ul
          key={`ul-${bIdx}`}
          className="mt-5 list-disc space-y-2.5 pl-6 text-base leading-relaxed text-neutral-700 marker:text-accentDark sm:text-[17px]"
        >
          {lines.map((l, li) => (
            <li key={li} className="pl-1">
              {l.trim().replace(/^[-*•]\s+/, "")}
            </li>
          ))}
        </ul>
      );
    }

    // Numbered list
    if (lines.every((l) => /^\d+\.\s+/.test(l.trim()))) {
      return (
        <ol
          key={`ol-${bIdx}`}
          className="mt-5 list-decimal space-y-2.5 pl-6 text-base leading-relaxed text-neutral-700 marker:font-semibold marker:text-accentDark sm:text-[17px]"
        >
          {lines.map((l, li) => (
            <li key={li} className="pl-1">
              {l.trim().replace(/^\d+\.\s+/, "")}
            </li>
          ))}
        </ol>
      );
    }

    return (
      <p key={`p-${bIdx}`} className="mt-5 whitespace-pre-line text-base leading-[1.85] text-neutral-700 sm:text-[17px]">
        {block}
      </p>
    );
  });
}

/**
 * Renders article content:
 * - In `rich` mode, safely renders HTML/Markdown headings, tables, lists, blockquotes, and links.
 * - Otherwise renders clean plain text (used for card excerpts).
 */
export default function BlogContent({ content, className = "", rich = false }) {
  if (!rich) {
    return <div className={`whitespace-pre-line ${className}`}>{htmlToText(content)}</div>;
  }

  const raw = String(content || "").trim();
  if (!raw) return null;

  if (hasHtmlTags(raw)) {
    const parsed = new DOMParser().parseFromString(raw, "text/html");
    const headingCounter = { current: 0 };
    const nodes = Array.from(parsed.body.childNodes).map((node, i) =>
      renderDomNode(node, `n-${i}`, headingCounter)
    );
    return <div className={className}>{nodes}</div>;
  }

  return <div className={className}>{renderMarkdownOrPlain(raw)}</div>;
}
