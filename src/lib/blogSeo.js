import { htmlToText } from "../components/BlogContent.jsx";

export const GPT_BLOG_PROMPT = `Write a comprehensive, SEO-friendly blog article for Inforag Technology (AI Automation, Digital Marketing, Local SEO, SEO, Social Media, Web Design & Dev).

IMPORTANT: Follow this EXACT section-tag format below. Do NOT wrap the whole output in JSON or add extra commentary before ===TITLE=== or after ===END===. Inside ===CONTENT===, write clean HTML tags directly (no escaping needed).

Internal pages you SHOULD naturally link inside ===CONTENT=== where relevant:
- /services/ai-automation (AI Automation)
- /services/digital-marketing (Digital Marketing)
- /services/seo-content-marketing (SEO & Content Marketing)
- /services/branding-creative (Branding & Creative)
- /services/ecommerce-growth (E-Commerce Growth)
- /services/websites-landing-pages (Websites & Landing Pages)
- /works (Our Work / Case Studies)
- /blog (Inforag Blog)
- /contact (Contact / Free Strategy Call)

===TITLE===
Clear, compelling headline (45-65 characters)
===SLUG===
lowercase-hyphen-slug
===CATEGORY===
ai-automation
===EXCERPT===
Concise 2-sentence executive summary for Quick Summary & Key Takeaway box.
===KEYWORDS===
primary keyword, secondary keyword 1, secondary keyword 2, long tail keyword, related term
===META_TITLE===
SEO title (50-60 characters)
===META_DESCRIPTION===
SEO description (140-158 characters)
===COVER_ALT===
Descriptive alt text for cover image including primary keyword
===CTA===
Heading: Short closing call-to-action heading
Text: One supporting sentence explaining the next step.
Button: Book a free call
Link: /contact
===FAQS===
Q: First common question?
A: Clear, helpful answer.
Q: Second common question?
A: Clear, helpful answer.
===CONTENT===
<p>Engaging opening paragraph with the primary keyword...</p>
<h2>Main Section Heading</h2>
<p>Detailed practical guidance with natural internal links like <a href="/services/ai-automation">AI automation solutions</a>.</p>
<h3>Sub-section Heading</h3>
<ul>
  <li>Actionable bullet point</li>
  <li>Second actionable point</li>
</ul>
<table>
  <thead><tr><th>Option</th><th>Best For</th><th>Impact</th></tr></thead>
  <tbody><tr><td>Option A</td><td>Growing teams</td><td>High ROI</td></tr></tbody>
</table>
<blockquote>Short memorable takeaway or insight quote.</blockquote>
<h2>Conclusion</h2>
<p>Clear summary and next step pointing to <a href="/contact">our team</a>.</p>
===END===

Allowed values for ===CATEGORY===: ai-automation, digital-marketing, local-seo, seo, social-media, web-design-dev.
Rules:
- Keep every ===TAG=== marker on its own line.
- Always end ===CONTENT=== with <h2>Conclusion</h2> (renders as a styled closing highlight band on the live page).
- If including images inside ===CONTENT===, use clean <figure><img src="https://..." alt="descriptive alt" /><figcaption>Optional caption</figcaption></figure> without inline styles or fixed pixel widths.`;

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "your", "into", "how", "what", "why",
  "are", "was", "were", "have", "has", "had", "will", "would", "can", "could", "all", "our",
  "more", "most", "best", "guide", "about", "when", "where", "which", "their", "there", "these",
  "those", "than", "then", "also", "just", "over", "some", "such", "only", "very", "like", "make",
  "does", "into", "they", "them", "been", "being", "each", "both", "much", "many", "very", "need",
  "using", "used", "uses", "through", "between", "after", "before", "while", "should", "here",
  "want", "know", "help", "even", "still", "every", "well", "good", "great", "high", "time",
]);

const KNOWN_CATEGORY_SLUGS = new Set([
  "ai-automation",
  "digital-marketing",
  "local-seo",
  "seo",
  "social-media",
  "web-design-dev",
]);

export function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function normalizeCategorySlug(raw) {
  const s = slugify(raw);
  if (KNOWN_CATEGORY_SLUGS.has(s)) return s;
  if (/ai|automation|agent|llm|chatbot|workflow/.test(s)) return "ai-automation";
  if (/local/.test(s) && /seo/.test(s)) return "local-seo";
  if (/seo|search/.test(s)) return "seo";
  if (/social|instagram|linkedin|facebook/.test(s)) return "social-media";
  if (/web|design|dev|landing|react|ecommerce/.test(s)) return "web-design-dev";
  if (/digital|marketing|ppc|ads|lead/.test(s)) return "digital-marketing";
  return "";
}

export function estimateReadingTime(post) {
  const override = String(post?.reading_time_override || "").trim();
  if (override) return override;
  const text = `${htmlToText(post?.title || "")} ${htmlToText(post?.excerpt || "")} ${htmlToText(post?.content || "")}`;
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 180))} min read`;
}

export function generateKeywordsFromArticle(post, existingBlogs = [], maxCount = 8) {
  const titleText = htmlToText(post?.title || "");
  const excerptText = htmlToText(post?.excerpt || "");
  const bodyText = htmlToText(post?.content || "");

  const freq = new Map();
  const addTokens = (text, weight) => {
    const words = String(text || "")
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !STOP_WORDS.has(w) && !/^\d+$/.test(w));

    words.forEach((w) => {
      if (w.length >= 4) freq.set(w, (freq.get(w) || 0) + weight);
    });

    // Also detect meaningful 2-word phrases (bigrams)
    for (let i = 0; i < words.length - 1; i++) {
      const a = words[i];
      const b = words[i + 1];
      if (a.length >= 2 && b.length >= 3) {
        const phrase = `${a} ${b}`;
        freq.set(phrase, (freq.get(phrase) || 0) + weight * 1.4);
      }
    }
  };

  addTokens(titleText, 4);
  addTokens(excerptText, 2.5);
  addTokens(bodyText, 1);

  const ranked = [...freq.entries()]
    .filter(([, score]) => score >= 2)
    .sort((a, b) => b[1] - a[1])
    .map(([term]) => term);

  // Also check existing articles' keywords for overlap/reinforcement
  const existingPool = [];
  (Array.isArray(existingBlogs) ? existingBlogs : []).forEach((b) => {
    (Array.isArray(b?.keywords) ? b.keywords : []).forEach((k) => {
      if (k && !existingPool.includes(k)) existingPool.push(k);
    });
  });

  const combined = [...new Set([...ranked, ...existingPool])].slice(0, maxCount);
  return combined;
}

export function generateFaqJsonLd(faqs = []) {
  const valid = (Array.isArray(faqs) ? faqs : []).filter(
    (f) => String(f?.question || "").trim() && String(f?.answer || "").trim()
  );
  if (!valid.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: valid.map((f) => ({
      "@type": "Question",
      name: String(f.question).trim(),
      acceptedAnswer: {
        "@type": "Answer",
        text: String(f.answer).trim(),
      },
    })),
  };
}

export function computeSeoScore(post) {
  const title = String(post?.title || "").trim();
  const slug = String(post?.slug || "").trim();
  const metaTitle = String(post?.meta_title || title).trim();
  const metaDesc = String(post?.meta_description || post?.excerpt || "").trim();
  const bodyText = htmlToText(post?.content || "");
  const words = bodyText.trim().split(/\s+/).filter(Boolean).length;
  const keywords = Array.isArray(post?.keywords) ? post.keywords.filter(Boolean) : [];
  const faqs = Array.isArray(post?.faqs) ? post.faqs.filter((f) => f?.question && f?.answer) : [];
  const hasH2 = /<h2\b/i.test(post?.content || "") || /^##\s+/m.test(post?.content || "");
  const hasConclusion =
    /<h2[^>]*>\s*conclusion\s*<\/h2>/i.test(post?.content || "") || /^##\s+conclusion\s*$/im.test(post?.content || "");
  const hasCover = Boolean(String(post?.image_url || "").trim());
  const hasCoverAlt = Boolean(String(post?.cover_alt || "").trim());
  const primaryKw = String(keywords[0] || "").toLowerCase();

  const checks = [
    { label: "Title present (20–75 chars)", ok: title.length >= 20 && title.length <= 75, weight: 10 },
    { label: "Clean URL slug", ok: Boolean(slug) && /^[a-z0-9-]+$/.test(slug), weight: 8 },
    { label: "Meta title length (35–65 chars)", ok: metaTitle.length >= 35 && metaTitle.length <= 65, weight: 12 },
    { label: "Meta description (110–165 chars)", ok: metaDesc.length >= 110 && metaDesc.length <= 165, weight: 12 },
    { label: "Cover image attached", ok: hasCover, weight: 8 },
    { label: "Cover image alt text", ok: hasCoverAlt, weight: 8 },
    { label: "Target keywords added (2+)", ok: keywords.length >= 2, weight: 10 },
    {
      label: "Primary keyword in title/body",
      ok: Boolean(primaryKw) && `${title} ${bodyText}`.toLowerCase().includes(primaryKw),
      weight: 8,
    },
    { label: "Article depth (300+ words)", ok: words >= 300, weight: 10 },
    { label: "Structured H2 headings", ok: hasH2, weight: 6 },
    { label: "Conclusion closing band (H2: Conclusion)", ok: hasConclusion, weight: 4 },
    { label: "FAQs for schema (1+)", ok: faqs.length >= 1, weight: 4 },
  ];

  const score = checks.reduce((sum, c) => sum + (c.ok ? c.weight : 0), 0);
  return { score, words, checks };
}

export function autoOptimizeSeo(post, existingBlogs = []) {
  const cleanTitle = htmlToText(post.title || "").trim();
  const cleanBody = htmlToText(post.content || "").trim();
  const cleanExcerpt = htmlToText(post.excerpt || "").trim();

  const nextSlug = post.slug || slugify(cleanTitle);
  const nextMetaTitle =
    post.meta_title && post.meta_title.length >= 35 && post.meta_title.length <= 65
      ? post.meta_title
      : cleanTitle.slice(0, 60);

  const descSource = cleanExcerpt || cleanBody;
  const nextMetaDesc =
    post.meta_description && post.meta_description.length >= 110 && post.meta_description.length <= 165
      ? post.meta_description
      : descSource.length > 155
        ? descSource.slice(0, 155).replace(/\s+\S*$/, "")
        : descSource;

  let nextKeywords = Array.isArray(post.keywords) ? post.keywords.filter(Boolean) : [];
  if (nextKeywords.length < 3) {
    const generated = generateKeywordsFromArticle(post, existingBlogs, 8);
    nextKeywords = [...new Set([...nextKeywords, ...generated])].slice(0, 8);
  }

  return {
    ...post,
    slug: nextSlug,
    cover_alt: post.cover_alt || cleanTitle,
    meta_title: nextMetaTitle,
    meta_description: nextMetaDesc,
    canonical_url:
      post.canonical_url || `https://www.inforag.com/blog/${post.category || "ai-automation"}/${nextSlug}`,
    keywords: nextKeywords,
    excerpt: cleanExcerpt || descSource.slice(0, 180),
    reading_time_override: post.reading_time_override || estimateReadingTime(post),
  };
}

function escapeAttr(val) {
  return String(val || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function safeMediaUrl(raw) {
  const s = String(raw || "").trim();
  if (/^(https?:\/\/|\/(?!\/))/i.test(s)) return s;
  return "";
}

function safeLinkUrl(raw) {
  const s = String(raw || "").trim();
  if (/^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(s)) return s;
  return "";
}

function maybeDecodeEscapedHtml(raw) {
  const s = String(raw || "");
  if (!/<[a-z]/i.test(s) && /&lt;(?:h[1-6]|p|div|ul|ol|li|img|figure|table|blockquote|article|section)\b/i.test(s)) {
    const doc = new DOMParser().parseFromString(s, "text/html");
    return doc.body.textContent || s;
  }
  return s;
}

const STRIP_BLOCKS = new Set([
  "SCRIPT", "STYLE", "NOSCRIPT", "IFRAME", "OBJECT", "EMBED",
  "SVG", "CANVAS", "FORM", "INPUT", "BUTTON", "SELECT", "TEXTAREA",
  "NAV", "FOOTER", "META", "LINK", "TITLE", "HEAD",
]);
const UNWRAP_TAGS = new Set([
  "DIV", "SECTION", "ARTICLE", "MAIN", "ASIDE", "HEADER", "SPAN", "FONT", "CENTER", "BODY", "HTML",
]);
const ALLOWED_TAGS = new Set([
  "H1", "H2", "H3", "H4", "H5", "H6", "P", "UL", "OL", "LI",
  "STRONG", "B", "EM", "I", "U", "S", "DEL", "SUP", "SUB",
  "A", "IMG", "FIGURE", "FIGCAPTION", "BLOCKQUOTE",
  "CODE", "PRE", "TABLE", "THEAD", "TBODY", "TFOOT", "TR", "TH", "TD", "HR", "BR",
]);

function serializeCleanNode(node, ctx) {
  if (node.nodeType === 3) {
    return node.nodeValue
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }
  if (node.nodeType !== 1) return "";
  const tag = node.tagName;
  if (STRIP_BLOCKS.has(tag)) return "";

  if (tag === "BR") return "<br />";
  if (tag === "HR") return "<hr />";

  if (tag === "IMG") {
    const src = safeMediaUrl(
      node.getAttribute("src") || node.getAttribute("data-src") || node.getAttribute("data-lazy-src") || ""
    );
    if (!src) return "";
    const alt = (node.getAttribute("alt") || "").trim();
    ctx.images.push({ src, alt });
    return `<img src="${escapeAttr(src)}" alt="${escapeAttr(alt)}" />`;
  }

  if (UNWRAP_TAGS.has(tag) || !ALLOWED_TAGS.has(tag)) {
    const inner = Array.from(node.childNodes).map((c) => serializeCleanNode(c, ctx)).join("");
    if (["DIV", "SECTION", "ARTICLE", "MAIN", "ASIDE", "HEADER"].includes(tag) && inner.trim()) {
      // Keep block separation clean without adding noisy wrapper tags
      return `${inner}\n`;
    }
    return inner;
  }

  if (tag === "FIGURE") {
    const imgEl = node.querySelector("img");
    if (!imgEl) return "";
    const src = safeMediaUrl(
      imgEl.getAttribute("src") || imgEl.getAttribute("data-src") || imgEl.getAttribute("data-lazy-src") || ""
    );
    if (!src) return "";
    const alt = (imgEl.getAttribute("alt") || "").trim();
    const capEl = node.querySelector("figcaption");
    const cap = (capEl?.textContent || "").trim();
    ctx.images.push({ src, alt });
    return cap
      ? `<figure><img src="${escapeAttr(src)}" alt="${escapeAttr(alt)}" /><figcaption>${cap.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</figcaption></figure>`
      : `<figure><img src="${escapeAttr(src)}" alt="${escapeAttr(alt)}" /></figure>`;
  }

  if (tag === "A") {
    const href = safeLinkUrl(node.getAttribute("href"));
    const inner = Array.from(node.childNodes).map((c) => serializeCleanNode(c, ctx)).join("").trim();
    if (!inner) return "";
    if (!href) return inner;
    return `<a href="${escapeAttr(href)}">${inner}</a>`;
  }

  if (tag === "H1") {
    const inner = Array.from(node.childNodes).map((c) => serializeCleanNode(c, ctx)).join("").trim();
    if (!inner) return "";
    const plain = (node.textContent || "").trim();
    // Skip duplicate H1 matching the extracted article title
    if (!ctx.titleSkipped && (!ctx.extractedTitle || plain.toLowerCase() === ctx.extractedTitle.toLowerCase())) {
      ctx.extractedTitle = ctx.extractedTitle || plain;
      ctx.titleSkipped = true;
      return "";
    }
    return `<h2>${inner}</h2>`;
  }

  const outTag = tag === "B" ? "strong" : tag === "I" ? "em" : tag === "DEL" ? "s" : tag.toLowerCase();
  const inner = Array.from(node.childNodes).map((c) => serializeCleanNode(c, ctx)).join("");
  if (outTag === "p") {
    const trimmed = inner.trim();
    if (!trimmed || trimmed === "&nbsp;") return "";
    // Upgrade paragraphs that only contain an image into clean <figure>
    if (/^<img\b[^>]*\/?>$/i.test(trimmed)) {
      return `<figure>${trimmed}</figure>`;
    }
    return `<p>${trimmed}</p>`;
  }
  if (!inner.trim() && !["td", "th", "img"].includes(outTag)) return "";
  return `<${outTag}>${inner}</${outTag}>`;
}

/**
 * Sanitizes pasted HTML into clean, style-free, semantic blog HTML so foreign tags,
 * inline styles, classes, Word/Docs markup, or oversized images never break blog UI.
 */
export function sanitizeAndNormalizeHtml(rawHtml, knownTitle = "") {
  const decoded = maybeDecodeEscapedHtml(rawHtml);
  const doc = new DOMParser().parseFromString(decoded, "text/html");

  const metaTitle =
    doc.querySelector("title")?.textContent?.trim() ||
    doc.querySelector('meta[property="og:title"]')?.getAttribute("content")?.trim() ||
    "";
  const metaDesc =
    doc.querySelector('meta[name="description"]')?.getAttribute("content")?.trim() ||
    doc.querySelector('meta[property="og:description"]')?.getAttribute("content")?.trim() ||
    "";
  const metaKw = doc.querySelector('meta[name="keywords"]')?.getAttribute("content")?.trim() || "";
  const ogImage = safeMediaUrl(
    doc.querySelector('meta[property="og:image"]')?.getAttribute("content")?.trim() || ""
  );

  // Extract valid JSON-LD if present in pasted HTML before stripping <script>
  let schemaJson = null;
  let schemaFaqs = [];
  doc.querySelectorAll('script[type="application/ld+json"]').forEach((sc) => {
    try {
      const parsed = JSON.parse(sc.textContent || "");
      if (parsed && typeof parsed === "object") {
        if (!schemaJson) schemaJson = parsed;
        const nodes = Array.isArray(parsed["@graph"]) ? parsed["@graph"] : [parsed];
        nodes.forEach((n) => {
          if (n?.["@type"] === "FAQPage" && Array.isArray(n.mainEntity)) {
            n.mainEntity.forEach((q) => {
              const question = String(q?.name || "").trim();
              const answer = String(q?.acceptedAnswer?.text || "").trim();
              if (question && answer) schemaFaqs.push({ question, answer });
            });
          }
        });
      }
    } catch {
      // ignore invalid script JSON
    }
  });

  const firstH1 = doc.querySelector("h1")?.textContent?.trim() || "";
  const rootEl = doc.querySelector("article") || doc.querySelector("main") || doc.body;
  const ctx = {
    extractedTitle: knownTitle || firstH1 || metaTitle,
    titleSkipped: Boolean(knownTitle && firstH1 && firstH1.toLowerCase() !== knownTitle.toLowerCase()),
    images: [],
  };

  let html = Array.from(rootEl?.childNodes || [])
    .map((c) => serializeCleanNode(c, ctx))
    .join("\n")
    // Wrap standalone top-level <img> inside clean <figure>
    .replace(/^(<img\b[^>]*\/?>)$/gim, "<figure>$1</figure>")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  // If the entire content was plain text mixed with inline <img>/<a/>, wrap stray lines
  if (html && !/<(h[1-6]|p|ul|ol|table|blockquote|pre|figure|hr)\b/i.test(html)) {
    html = html
      .split(/\n{2,}/)
      .map((chunk) => chunk.trim())
      .filter(Boolean)
      .map((chunk) => (/^<(img|figure)\b/i.test(chunk) ? chunk : `<p>${chunk}</p>`))
      .join("\n");
  }

  return {
    html,
    title: firstH1 || metaTitle,
    metaTitle,
    metaDesc,
    keywords: metaKw ? metaKw.split(",").map((k) => k.trim()).filter(Boolean) : [],
    ogImage,
    images: ctx.images,
    schemaJson,
    schemaFaqs,
  };
}

function inlineMd(s) {
  return String(s || "")
    // Handle Markdown images FIRST before link regex so ![alt](url) never turns into !<a>
    .replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g, (_m, alt, url, title) => {
      const safe = safeMediaUrl(url);
      if (!safe) return "";
      const a = escapeAttr(alt || title || "");
      return `<img src="${escapeAttr(safe)}" alt="${a}" />`;
    })
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label, url) => {
      const safe = safeLinkUrl(url);
      return safe ? `<a href="${escapeAttr(safe)}">${label}</a>` : label;
    });
}

function markdownToSimpleHtml(md) {
  const lines = String(md || "").replace(/\r\n/g, "\n").split("\n");
  const out = [];
  let inUl = false;
  let inOl = false;
  let inCode = false;
  let codeBuf = [];
  let tableBuf = [];

  const closeLists = () => {
    if (inUl) { out.push("</ul>"); inUl = false; }
    if (inOl) { out.push("</ol>"); inOl = false; }
  };

  const flushTable = () => {
    if (tableBuf.length < 2) {
      tableBuf.forEach((l) => out.push(`<p>${inlineMd(l)}</p>`));
      tableBuf = [];
      return;
    }
    const splitRow = (row) =>
      row.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
    const headerCells = splitRow(tableBuf[0]);
    const bodyStart = /^\|?[\s:-]+\|[\s|:-]*$/.test(tableBuf[1]) ? 2 : 1;
    const thead = `<thead><tr>${headerCells.map((c) => `<th>${inlineMd(c)}</th>`).join("")}</tr></thead>`;
    const tbody = `<tbody>${tableBuf
      .slice(bodyStart)
      .map((r) => `<tr>${splitRow(r).map((c) => `<td>${inlineMd(c)}</td>`).join("")}</tr>`)
      .join("")}</tbody>`;
    out.push(`<table>${thead}${tbody}</table>`);
    tableBuf = [];
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();

    if (/^```/.test(trimmed)) {
      closeLists();
      if (tableBuf.length) flushTable();
      if (inCode) {
        out.push(`<pre><code>${codeBuf.join("\n").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</code></pre>`);
        codeBuf = [];
        inCode = false;
      } else {
        inCode = true;
      }
      continue;
    }
    if (inCode) {
      codeBuf.push(rawLine);
      continue;
    }

    if (/^\|.*\|$/.test(trimmed)) {
      closeLists();
      tableBuf.push(trimmed);
      continue;
    } else if (tableBuf.length) {
      flushTable();
    }

    if (!trimmed) {
      closeLists();
      continue;
    }

    if (/^---+$/.test(trimmed)) {
      closeLists();
      out.push("<hr />");
    } else if (/^###\s+/.test(trimmed)) {
      closeLists();
      out.push(`<h3>${inlineMd(trimmed.replace(/^###\s+/, ""))}</h3>`);
    } else if (/^##\s+/.test(trimmed)) {
      closeLists();
      out.push(`<h2>${inlineMd(trimmed.replace(/^##\s+/, ""))}</h2>`);
    } else if (/^#\s+/.test(trimmed)) {
      closeLists();
      out.push(`<h1>${inlineMd(trimmed.replace(/^#\s+/, ""))}</h1>`);
    } else if (/^[-*•]\s+/.test(trimmed)) {
      if (inOl) { out.push("</ol>"); inOl = false; }
      if (!inUl) { out.push("<ul>"); inUl = true; }
      out.push(`<li>${inlineMd(trimmed.replace(/^[-*•]\s+/, ""))}</li>`);
    } else if (/^\d+[.)]\s+/.test(trimmed)) {
      if (inUl) { out.push("</ul>"); inUl = false; }
      if (!inOl) { out.push("<ol>"); inOl = true; }
      out.push(`<li>${inlineMd(trimmed.replace(/^\d+[.)]\s+/, ""))}</li>`);
    } else if (/^>\s+/.test(trimmed)) {
      closeLists();
      out.push(`<blockquote>${inlineMd(trimmed.replace(/^>\s+/, ""))}</blockquote>`);
    } else if (/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/.test(trimmed)) {
      closeLists();
      const im = trimmed.match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/);
      const safe = safeMediaUrl(im[2]);
      if (safe) {
        const alt = escapeAttr(im[1] || "");
        const cap = (im[3] || "").trim();
        out.push(
          cap
            ? `<figure><img src="${escapeAttr(safe)}" alt="${alt}" /><figcaption>${escapeAttr(cap)}</figcaption></figure>`
            : `<figure><img src="${escapeAttr(safe)}" alt="${alt}" /></figure>`
        );
      }
    } else if (/^<(h[1-6]|p|ul|ol|table|blockquote|pre|div|hr|figure|img|figcaption|section|article)\b/i.test(trimmed)) {
      closeLists();
      const cleanBlock = /^<img\b/i.test(trimmed) ? `<figure>${trimmed}</figure>` : trimmed;
      out.push(cleanBlock);
    } else {
      closeLists();
      out.push(`<p>${inlineMd(trimmed)}</p>`);
    }
  }

  closeLists();
  if (tableBuf.length) flushTable();
  if (inCode && codeBuf.length) {
    out.push(`<pre><code>${codeBuf.join("\n").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</code></pre>`);
  }
  return out.join("\n");
}

function stripOuterFence(text) {
  const t = String(text || "").trim();
  const closed = t.match(/^```(?:json|html|htm|markdown|md|txt|text)?[ \t]*\n([\s\S]+?)\n[ \t]*```[ \t]*$/i);
  if (closed) return closed[1].trim();
  // Also handle unclosed opening fence pasted partially from ChatGPT/Gemini
  const unclosed = t.match(/^```(?:json|html|htm|markdown|md|txt|text)?[ \t]*\n([\s\S]+)$/i);
  return unclosed ? unclosed[1].replace(/\n[ \t]*```[ \t]*$/, "").trim() : t;
}

function parseFaqsBlock(text) {
  const faqs = [];
  const src = String(text || "").trim();
  if (!src) return faqs;

  const qaRegex =
    /(?:^|\n)(?:\d+[.)]\s*)?(?:\*\*)?Q\d*\s*[:.]\s*(.+?)(?:\*\*)?\n+(?:\*\*)?A\d*\s*[:.]\s*([\s\S]+?)(?=\n+(?:\d+[.)]\s*)?(?:\*\*)?Q\d*\s*[:.]|\n*$)/gi;
  let m;
  while ((m = qaRegex.exec(src)) !== null) {
    const q = m[1].replace(/^\*\*|\*\*$/g, "").trim();
    const a = m[2].replace(/^\*\*|\*\*$/g, "").trim();
    if (q && a) faqs.push({ question: q, answer: a });
  }
  if (faqs.length) return faqs;

  const hRegex = /(?:^|\n)(?:###\s+|\*\*)([^\n?*#]+\?)(?:\*\*)?\s*\n+([^\n#][\s\S]*?)(?=\n+(?:###\s+|\*\*[^\n]+\?)|\n*$)/g;
  while ((m = hRegex.exec(src)) !== null) {
    const q = m[1].trim();
    const a = m[2].replace(/^A\d*\s*[:.]\s*/i, "").trim();
    if (q && a) faqs.push({ question: q, answer: a });
  }
  if (faqs.length) return faqs;

  // Plain untagged "Question?\nAnswer" pairs inside an explicit FAQ section
  const plainQRegex = /(?:^|\n)([^\n#?]{8,160}\?)\s*\n+([^\n#?][\s\S]*?)(?=\n+[^\n#?]{8,160}\?|\n*$)/g;
  while ((m = plainQRegex.exec(src)) !== null) {
    const q = m[1].trim();
    const a = m[2].replace(/^A\d*\s*[:.]\s*/i, "").trim();
    if (q && a) faqs.push({ question: q, answer: a });
  }
  return faqs;
}

/**
 * Extracts labeled metadata written INSIDE HTML paragraphs (e.g. <p><strong>Title:</strong> ...</p>)
 * and FAQ sections (<h2>FAQs</h2><h3>Question?</h3><p>Answer</p>), stripping them from the live body.
 */
function extractHtmlLabelsAndFaqs(cleanHtml) {
  const meta = {};
  const faqs = [];
  const doc = new DOMParser().parseFromString(cleanHtml, "text/html");
  const labelMap = [
    ["title", /^(?:title|headline|blog title)\s*:\s*([\s\S]+)$/i],
    ["slug", /^(?:slug|url slug|permalink)\s*:\s*([\s\S]+)$/i],
    ["category", /^(?:category|topic)\s*:\s*([\s\S]+)$/i],
    ["excerpt", /^(?:summary|excerpt|short summary|quick summary)\s*:\s*([\s\S]+)$/i],
    ["keywords", /^(?:keywords?|tags?|target keywords?)\s*:\s*([\s\S]+)$/i],
    ["meta_title", /^(?:meta title|seo title)\s*:\s*([\s\S]+)$/i],
    ["meta_description", /^(?:meta description|seo description)\s*:\s*([\s\S]+)$/i],
    ["image_url", /^(?:cover image|featured image|image url|image)\s*:\s*([\s\S]+)$/i],
    ["cover_alt", /^(?:cover alt|image alt|alt text)\s*:\s*([\s\S]+)$/i],
    ["cta_heading", /^(?:cta heading|cta title)\s*:\s*([\s\S]+)$/i],
    ["cta_text", /^(?:cta text|cta description|cta line)\s*:\s*([\s\S]+)$/i],
    ["cta_button", /^(?:cta button|cta label)\s*:\s*([\s\S]+)$/i],
  ];

  // 1) Strip metadata-only <p>/<li> elements near the document body
  Array.from(doc.body.querySelectorAll("p, li")).forEach((el) => {
    const txt = (el.textContent || "").replace(/\s+/g, " ").trim();
    if (!txt || txt.length > 350) return;
    for (const [key, re] of labelMap) {
      const m = txt.match(re);
      if (m) {
        if (!meta[key]) meta[key] = m[1].trim();
        el.remove();
        break;
      }
    }
  });

  // 2) Extract inline HTML FAQ section (<h2>FAQs</h2> followed by <h3>Q?</h3><p>A</p> or Q:/A:)
  const children = Array.from(doc.body.children || []);
  const faqHeadingIdx = children.findIndex(
    (el) => /^H[2-4]$/.test(el.tagName) && /^(?:faqs?|frequently asked questions)/i.test((el.textContent || "").trim())
  );
  if (faqHeadingIdx !== -1) {
    const faqNodes = children.slice(faqHeadingIdx + 1);
    let currentQ = "";
    const toRemove = [children[faqHeadingIdx]];
    for (const el of faqNodes) {
      if (el.tagName === "H2") break; // next major section starts
      const txt = (el.textContent || "").replace(/\s+/g, " ").trim();
      toRemove.push(el);
      if (/^H[3-6]$/.test(el.tagName)) {
        currentQ = txt.replace(/^Q\d*\s*[:.]\s*/i, "").trim();
      } else if (el.tagName === "P") {
        const qm = txt.match(/^Q\d*\s*[:.]\s*(.+)$/i);
        const am = txt.match(/^A\d*\s*[:.]\s*(.+)$/i);
        if (qm) {
          currentQ = qm[1].trim();
        } else if (am && currentQ) {
          faqs.push({ question: currentQ, answer: am[1].trim() });
          currentQ = "";
        } else if (currentQ && txt) {
          faqs.push({ question: currentQ, answer: txt });
          currentQ = "";
        }
      }
    }
    if (faqs.length) {
      toRemove.forEach((n) => n.remove());
    }
  }

  return { meta, faqs, html: doc.body.innerHTML.trim() };
}

/**
 * Stage 1 (Zero-Fail): Parse ===SECTION=== delimited format produced by GPT_BLOG_PROMPT.
 * No JSON escaping issues ever — HTML tags, quotes, tables, and images stay 100% intact.
 */
function parseSectionTagsFormat(raw) {
  if (!/^\s*===[A-Z_]+===/m.test(raw)) return null;

  const sections = {};
  const markerRe = /^[ \t]*===([A-Z_]+)===[ \t]*$/gm;
  const markers = [];
  let match;
  while ((match = markerRe.exec(raw)) !== null) {
    markers.push({ key: match[1].toUpperCase(), start: match.index, contentStart: match.index + match[0].length });
  }
  if (!markers.length) return null;

  for (let i = 0; i < markers.length; i++) {
    const cur = markers[i];
    if (cur.key === "END") continue;
    const endIdx = i + 1 < markers.length ? markers[i + 1].start : raw.length;
    sections[cur.key] = raw.slice(cur.contentStart, endIdx).trim();
  }

  const detected = [];
  const data = {};
  let imageCount = 0;

  if (sections.TITLE) {
    data.title = sections.TITLE.replace(/^#+\s*/, "").replace(/\n+/g, " ").trim();
    detected.push("Title");
  }
  if (sections.SLUG) {
    data.slug = slugify(sections.SLUG);
  } else if (data.title) {
    data.slug = slugify(data.title);
  }
  if (sections.CATEGORY) {
    const cat = normalizeCategorySlug(sections.CATEGORY);
    if (cat) {
      data.category = cat;
      detected.push("Category");
    }
  } else if (data.title) {
    const inferred = normalizeCategorySlug(data.title);
    if (inferred) data.category = inferred;
  }
  if (sections.EXCERPT || sections.SUMMARY) {
    data.excerpt = (sections.EXCERPT || sections.SUMMARY).replace(/\s+/g, " ").trim();
    detected.push("Summary");
  }
  if (sections.KEYWORDS || sections.TAGS) {
    data.keywords = (sections.KEYWORDS || sections.TAGS)
      .split(/[,;|\n]/)
      .map((k) => k.replace(/^[-*]\s*/, "").trim())
      .filter(Boolean);
  }
  if (sections.META_TITLE) data.meta_title = sections.META_TITLE.replace(/\s+/g, " ").trim();
  if (sections.META_DESCRIPTION) data.meta_description = sections.META_DESCRIPTION.replace(/\s+/g, " ").trim();
  if (data.meta_title || data.meta_description || data.keywords?.length) detected.push("SEO Meta");

  const coverUrl = safeMediaUrl(sections.COVER_IMAGE || sections.IMAGE_URL || "");
  if (coverUrl) {
    data.image_url = coverUrl;
    detected.push("Cover Image");
  }
  if (sections.COVER_ALT) data.cover_alt = sections.COVER_ALT.replace(/\s+/g, " ").trim();

  if (sections.CTA) {
    const getCtaField = (pat) => {
      const mm = sections.CTA.match(new RegExp(`^(?:${pat})\\s*:\\s*(.+)$`, "im"));
      return mm?.[1]?.trim() || "";
    };
    const heading = getCtaField("Heading|Title");
    if (heading) {
      data.cta = {
        heading,
        text: getCtaField("Text|Description|Line"),
        buttonLabel: getCtaField("Button|Label") || "Start a project",
        buttonLink: getCtaField("Link|URL") || "/contact",
      };
      detected.push("CTA");
    }
  }

  if (sections.FAQS || sections.FAQ) {
    const faqs = parseFaqsBlock(sections.FAQS || sections.FAQ);
    if (faqs.length) {
      data.faqs = faqs;
      data.schema_json = generateFaqJsonLd(faqs);
      detected.push(`FAQs (${faqs.length})`);
    }
  }

  const rawBody = sections.CONTENT || sections.BODY || "";
  if (rawBody) {
    const unwrappedBody = stripOuterFence(rawBody);
    const asHtml = /<(p|h[1-6]|ul|ol|table|blockquote|pre|img|figure|div|section|article)\b/i.test(unwrappedBody)
      ? unwrappedBody
      : markdownToSimpleHtml(unwrappedBody);
    const norm = sanitizeAndNormalizeHtml(asHtml, data.title || "");
    data.content = norm.html || asHtml;
    imageCount = norm.images.length;
    if (imageCount > 0) detected.push(`Images (${imageCount})`);
    if (!data.image_url && norm.images[0]?.src) {
      data.image_url = norm.images[0].src;
      if (!data.cover_alt && norm.images[0].alt) data.cover_alt = norm.images[0].alt;
      detected.push("Cover Image");
    }
    detected.push("Body");
  }

  if (!detected.length) return null;
  return { detected, data, mode: "tags", imageCount };
}

/**
 * Repairs raw unescaped newlines/tabs inside JSON double-quoted strings and trailing commas.
 */
function repairJsonStrings(str) {
  let out = "";
  let inStr = false;
  let escaped = false;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (inStr) {
      if (escaped) {
        out += ch;
        escaped = false;
      } else if (ch === "\\") {
        out += ch;
        escaped = true;
      } else if (ch === '"') {
        out += ch;
        inStr = false;
      } else if (ch === "\n") {
        out += "\\n";
      } else if (ch === "\r") {
        // drop CR inside JSON string
      } else if (ch === "\t") {
        out += "\\t";
      } else {
        out += ch;
      }
    } else {
      if (ch === '"') inStr = true;
      out += ch;
    }
  }
  return out.replace(/,\s*([}\]])/g, "$1");
}

function unescapeJsonFragment(s) {
  return String(s || "")
    .replace(/\\"/g, '"')
    .replace(/\\n/g, "\n")
    .replace(/\\r/g, "")
    .replace(/\\t/g, "\t")
    .replace(/\\\\/g, "\\")
    .trim();
}

/**
 * Nuclear recovery for slightly broken JSON (e.g. unescaped quotes inside HTML `"content": "<a href="/x">"`).
 * Extracts every known field cleanly so Title/Slug/Category/Excerpt/Keywords/Meta/CTA/FAQs/Body are NEVER blank.
 */
function recoverBrokenJsonArticle(raw) {
  if (!/"(?:title|content|body)"\s*:/.test(raw)) return null;
  const knownKeys =
    "title|slug|category|excerpt|summary|image_url|cover_image|cover_alt|keywords|meta_title|meta_description|cta|content|body|faqs";
  const nextKeyLookahead = `(?:"?\\s*,\\s*"(?:${knownKeys})"\\s*:|"?\\s*}\\s*$)`;

  const pickStr = (key) => {
    const re = new RegExp(`"${key}"\\s*:\\s*"([\\s\\S]*?)${nextKeyLookahead}`, "i");
    const m = raw.match(re);
    return m ? unescapeJsonFragment(m[1]) : "";
  };

  const obj = {};
  const title = pickStr("title");
  if (title) obj.title = title;
  const slug = pickStr("slug");
  if (slug) obj.slug = slug;
  const category = pickStr("category");
  if (category) obj.category = category;
  const excerpt = pickStr("excerpt") || pickStr("summary");
  if (excerpt) obj.excerpt = excerpt;
  const image_url = pickStr("image_url") || pickStr("cover_image");
  if (image_url) obj.image_url = image_url;
  const cover_alt = pickStr("cover_alt");
  if (cover_alt) obj.cover_alt = cover_alt;
  const meta_title = pickStr("meta_title");
  if (meta_title) obj.meta_title = meta_title;
  const meta_description = pickStr("meta_description");
  if (meta_description) obj.meta_description = meta_description;

  const kwMatch = raw.match(/"keywords"\s*:\s*\[([\s\S]*?)\]/i);
  if (kwMatch) {
    obj.keywords = kwMatch[1]
      .split(",")
      .map((s) => s.replace(/^\s*["']|["']\s*$/g, "").trim())
      .filter(Boolean);
  }

  const content = pickStr("content") || pickStr("body");
  if (content) obj.content = content;

  const ctaMatch = raw.match(/"cta"\s*:\s*\{([\s\S]*?)\}/i);
  if (ctaMatch) {
    try {
      obj.cta = JSON.parse(repairJsonStrings(`{${ctaMatch[1]}}`));
    } catch {
      const h = ctaMatch[1].match(/"heading"\s*:\s*"([^"]*)"/i)?.[1];
      const t = ctaMatch[1].match(/"text"\s*:\s*"([^"]*)"/i)?.[1];
      const b = ctaMatch[1].match(/"buttonLabel"\s*:\s*"([^"]*)"/i)?.[1];
      const l = ctaMatch[1].match(/"buttonLink"\s*:\s*"([^"]*)"/i)?.[1];
      if (h) obj.cta = { heading: h, text: t || "", buttonLabel: b || "Start a project", buttonLink: l || "/contact" };
    }
  }

  const faqMatch = raw.match(/"faqs"\s*:\s*\[([\s\S]*?)\]/i);
  if (faqMatch) {
    try {
      obj.faqs = JSON.parse(repairJsonStrings(`[${faqMatch[1]}]`));
    } catch {
      const items = [];
      const pairRe = /"question"\s*:\s*"([\s\S]*?)"\s*,\s*"answer"\s*:\s*"([\s\S]*?)"\s*}/gi;
      let pm;
      while ((pm = pairRe.exec(faqMatch[1])) !== null) {
        items.push({ question: unescapeJsonFragment(pm[1]), answer: unescapeJsonFragment(pm[2]) });
      }
      if (items.length) obj.faqs = items;
    }
  }

  if (!obj.title && !obj.content) return null;
  return obj;
}

function tryExtractJsonArticle(raw) {
  // Never steal a JSON-LD <script> block from inside a pasted HTML document
  if (/^\s*(?:<!doctype|<html|<article|<body|<div|<section|<h[1-6]|<p|<figure|<img)/i.test(raw)) {
    return null;
  }
  const fenced = raw.match(/```json[ \t]*\n([\s\S]+?)(?:\n[ \t]*```|$)/i);
  const candidate = fenced
    ? fenced[1].trim()
    : raw.startsWith("{") && raw.endsWith("}")
      ? raw
      : (() => {
          const first = raw.indexOf("{");
          const last = raw.lastIndexOf("}");
          return first !== -1 && last > first ? raw.slice(first, last + 1) : "";
        })();

  if (!candidate || !/"(?:title|content|body)"\s*:/.test(candidate)) return null;

  // Attempt 1: strict JSON.parse
  try {
    const obj = JSON.parse(candidate);
    if (obj && typeof obj === "object" && !Array.isArray(obj) && (obj.title || obj.content || obj.body)) {
      return { obj, repaired: false };
    }
  } catch {
    // Attempt 2: repair unescaped newlines/tabs/trailing commas/curly quotes
    try {
      const cleaned = repairJsonStrings(
        candidate.replace(/[\u201C\u201D]/g, '"').replace(/[\u2018\u2019]/g, "'")
      );
      const obj = JSON.parse(cleaned);
      if (obj && typeof obj === "object" && !Array.isArray(obj) && (obj.title || obj.content || obj.body)) {
        return { obj, repaired: true };
      }
    } catch {
      // Attempt 3: field-boundary recovery (survives unescaped quotes inside HTML strings!)
      const recovered = recoverBrokenJsonArticle(candidate);
      if (recovered) return { obj: recovered, repaired: true };
    }
  }
  return null;
}

export function parseSmartPaste(rawInput) {
  const unwrapped = stripOuterFence(String(rawInput || "").replace(/\r\n/g, "\n").trim());
  const raw = maybeDecodeEscapedHtml(unwrapped).trim();
  if (!raw) return { detected: [], data: {}, mode: "empty", imageCount: 0 };

  // 0) FASTEST & MOST RELIABLE: ===SECTION=== tagged format (zero escaping errors!)
  const taggedRes = parseSectionTagsFormat(raw);
  if (taggedRes) return taggedRes;

  // 1) JSON format (strict + auto-repair + broken-JSON key recovery)
  const jsonExtracted = tryExtractJsonArticle(raw);
  if (jsonExtracted?.obj) {
    const jsonObj = jsonExtracted.obj;
    const detected = [];
    const data = {};
    let imageCount = 0;

    if (typeof jsonObj.title === "string" && jsonObj.title.trim()) {
      data.title = jsonObj.title.trim();
      detected.push("Title");
    }
    if (typeof jsonObj.slug === "string" && jsonObj.slug.trim()) {
      data.slug = slugify(jsonObj.slug);
    } else if (data.title) {
      data.slug = slugify(data.title);
    }
    if (typeof jsonObj.category === "string" && jsonObj.category.trim()) {
      const cat = normalizeCategorySlug(jsonObj.category);
      if (cat) {
        data.category = cat;
        detected.push("Category");
      }
    }
    const rawExcerpt = jsonObj.excerpt || jsonObj.summary || "";
    if (typeof rawExcerpt === "string" && rawExcerpt.trim()) {
      data.excerpt = rawExcerpt.trim();
      detected.push("Summary");
    }
    const coverImg = safeMediaUrl(jsonObj.image_url || jsonObj.cover_image || "");
    if (coverImg) {
      data.image_url = coverImg;
      detected.push("Cover Image");
    }
    if (typeof jsonObj.cover_alt === "string" && jsonObj.cover_alt.trim()) {
      data.cover_alt = jsonObj.cover_alt.trim();
    }
    if (Array.isArray(jsonObj.keywords)) {
      data.keywords = jsonObj.keywords.map((k) => String(k || "").trim()).filter(Boolean);
    } else if (typeof jsonObj.keywords === "string") {
      data.keywords = jsonObj.keywords.split(/[,;|]/).map((k) => k.trim()).filter(Boolean);
    }
    if (typeof jsonObj.meta_title === "string" && jsonObj.meta_title.trim()) {
      data.meta_title = jsonObj.meta_title.trim();
    }
    if (typeof jsonObj.meta_description === "string" && jsonObj.meta_description.trim()) {
      data.meta_description = jsonObj.meta_description.trim();
    }
    if (data.meta_title || data.meta_description || data.keywords?.length) {
      detected.push("SEO Meta");
    }
    if (jsonObj.cta && typeof jsonObj.cta === "object") {
      data.cta = {
        heading: String(jsonObj.cta.heading || "").trim(),
        text: String(jsonObj.cta.text || "").trim(),
        buttonLabel: String(jsonObj.cta.buttonLabel || "Start a project").trim(),
        buttonLink: String(jsonObj.cta.buttonLink || "/contact").trim(),
      };
      if (data.cta.heading) detected.push("CTA");
    }
    const rawBody = jsonObj.content || jsonObj.body || "";
    if (typeof rawBody === "string" && rawBody.trim()) {
      const cleaned = rawBody.trim();
      const rawHtml = /<(p|h[1-6]|ul|ol|table|blockquote|pre|img|figure|div|section|article)\b/i.test(cleaned)
        ? cleaned
        : markdownToSimpleHtml(cleaned);
      const norm = sanitizeAndNormalizeHtml(rawHtml, data.title || "");
      data.content = norm.html || rawHtml;
      imageCount = norm.images.length;
      if (imageCount > 0) detected.push(`Images (${imageCount})`);
      if (!data.image_url && norm.images[0]?.src) {
        data.image_url = norm.images[0].src;
        if (!data.cover_alt && norm.images[0].alt) data.cover_alt = norm.images[0].alt;
      }
      detected.push("Body");
    }
    if (Array.isArray(jsonObj.faqs)) {
      const validFaqs = jsonObj.faqs
        .filter((f) => f && String(f.question || "").trim() && String(f.answer || "").trim())
        .map((f) => ({ question: String(f.question).trim(), answer: String(f.answer).trim() }));
      if (validFaqs.length) {
        data.faqs = validFaqs;
        data.schema_json = generateFaqJsonLd(validFaqs);
        detected.push(`FAQs (${validFaqs.length})`);
      }
    }
    return { detected, data, mode: jsonExtracted.repaired ? "json-repaired" : "json", imageCount };
  }

  // 2) HTML Document / Tagged Content (strips inline styles, scripts, noisy wrappers, preserves clean images!)
  const detected = [];
  const data = {};
  let imageCount = 0;

  const hasHtml = /<(?:!doctype|html|head|body|article|section|div|h[1-6]|p|ul|ol|table|blockquote|pre|img|figure)\b/i.test(raw);
  if (hasHtml) {
    // Pull optional leading plain "Label: value" metadata ONLY if lines before first HTML tag
    const firstTagIdx = raw.search(/<[a-z!]/i);
    const preamble = firstTagIdx > 0 ? raw.slice(0, firstTagIdx) : "";
    const pickPreamble = (labelPattern) => {
      if (!preamble) return "";
      const re = new RegExp(`^(?:[-*]\\s*)?(?:\\*\\*)?(?:${labelPattern})(?:\\*\\*)?\\s*:\\s*(.+)$`, "im");
      const mm = preamble.match(re);
      return mm?.[1]?.trim().replace(/^["']|["']$/g, "").trim() || "";
    };

    const htmlPart = firstTagIdx > 0 && preamble.includes(":") ? raw.slice(firstTagIdx) : raw;
    const norm = sanitizeAndNormalizeHtml(htmlPart, pickPreamble("Title|Headline|Blog Title"));
    const innerExtract = norm.html
      ? extractHtmlLabelsAndFaqs(norm.html)
      : { meta: {}, faqs: [], html: "" };
    const m = innerExtract.meta;

    const pTitle =
      pickPreamble("Title|Headline|Blog Title") ||
      m.title ||
      norm.title ||
      (() => {
        const tmpDoc = new DOMParser().parseFromString(innerExtract.html, "text/html");
        const firstH2 = tmpDoc.querySelector("h2")?.textContent?.trim() || "";
        if (firstH2 && firstH2.toLowerCase() !== "conclusion") return firstH2;
        const firstP = tmpDoc.querySelector("p")?.textContent?.trim() || "";
        if (firstP && firstP.length >= 10 && firstP.length <= 105 && !/[.!?]$/.test(firstP)) return firstP;
        return "";
      })();

    if (pTitle) {
      data.title = pTitle;
      data.slug = slugify(pickPreamble("Slug|URL Slug|Permalink") || m.slug || pTitle);
      detected.push("Title");
    }
    const pCat = normalizeCategorySlug(pickPreamble("Category|Topic") || m.category || pTitle || "");
    if (pCat) {
      data.category = pCat;
      detected.push("Category");
    }
    const pSummary = pickPreamble("Summary|Excerpt|Quick Summary") || m.excerpt;
    if (pSummary) {
      data.excerpt = pSummary;
      detected.push("Summary");
    }
    const pMetaTitle = pickPreamble("Meta Title|SEO Title") || m.meta_title || norm.metaTitle;
    const pMetaDesc = pickPreamble("Meta Description|SEO Description") || m.meta_description || norm.metaDesc;
    const pKw = pickPreamble("Keywords?|Tags?") || m.keywords;
    if (pMetaTitle) data.meta_title = pMetaTitle;
    if (pMetaDesc) data.meta_description = pMetaDesc;
    if (pKw) data.keywords = pKw.split(/[,;|]/).map((s) => s.trim()).filter(Boolean);
    else if (norm.keywords.length) data.keywords = norm.keywords;
    if (data.meta_title || data.meta_description || data.keywords?.length) detected.push("SEO Meta");

    const pCtaHeading = pickPreamble("CTA Heading|CTA Title") || m.cta_heading;
    const pCtaText = pickPreamble("CTA Text|CTA Description|CTA Line") || m.cta_text;
    const pCtaBtn = pickPreamble("CTA Button|CTA Label") || m.cta_button;
    if (pCtaHeading || pCtaText || pCtaBtn) {
      data.cta = {
        heading: pCtaHeading || "Ready to grow with us?",
        text: pCtaText || "Book a free strategy call with our team.",
        buttonLabel: pCtaBtn || "Start a project",
        buttonLink: "/contact",
      };
      detected.push("CTA");
    }

    const explicitCover = safeMediaUrl(pickPreamble("Cover Image|Featured Image|Image URL") || m.image_url || "");
    if (explicitCover) {
      data.image_url = explicitCover;
      if (m.cover_alt) data.cover_alt = m.cover_alt;
      detected.push("Cover Image");
    } else if (norm.ogImage) {
      data.image_url = norm.ogImage;
      detected.push("Cover Image");
    } else if (norm.images[0]?.src) {
      data.image_url = norm.images[0].src;
      if (m.cover_alt || norm.images[0].alt) data.cover_alt = m.cover_alt || norm.images[0].alt;
      detected.push("Cover Image");
    }

    imageCount = norm.images.length;
    if (imageCount > 0) detected.push(`Images (${imageCount})`);

    const combinedFaqs = norm.schemaFaqs.length ? norm.schemaFaqs : innerExtract.faqs;
    if (norm.schemaJson) data.schema_json = norm.schemaJson;
    if (combinedFaqs.length) {
      data.faqs = combinedFaqs;
      if (!data.schema_json) data.schema_json = generateFaqJsonLd(combinedFaqs);
      detected.push(`FAQs (${combinedFaqs.length})`);
    }

    const finalHtml = innerExtract.html || norm.html;
    if (finalHtml) {
      data.content = finalHtml;
      detected.push("Body");
      if (!data.excerpt) {
        const plain = htmlToText(finalHtml).replace(/\s+/g, " ").trim();
        if (plain.length > 40) data.excerpt = plain.slice(0, 165).replace(/\s+\S*$/, "");
      }
      if (!data.keywords?.length) {
        const autoKw = generateKeywordsFromArticle(data, [], 6);
        if (autoKw.length) data.keywords = autoKw;
      }
    }

    return { detected, data, mode: "html", imageCount };
  }

  // 3) FALLBACK: Structured OR completely untagged plain text / Markdown (supports ![alt](url) & bare image URLs!)
  const pickField = (labelPattern) => {
    const re = new RegExp(`^(?:[-*]\\s*)?(?:\\*\\*)?(?:${labelPattern})(?:\\*\\*)?\\s*:\\s*(?:\\*\\*)?(.+?)(?:\\*\\*)?$`, "im");
    const m = raw.match(re);
    return m?.[1]?.trim().replace(/^["'<]|["'>]$/g, "").trim() || "";
  };

  let promotedFirstLine = "";
  let titleLine = pickField("Title|Headline|Blog Title") || (raw.match(/^#\s+(.+)$/m)?.[1]?.trim() || "");
  if (!titleLine) {
    // Plain untagged fallback: promote first short non-label, non-URL line as Title!
    const firstLine = raw
      .split("\n")
      .map((l) => l.trim())
      .find((l) => l && !/^https?:\/\//i.test(l) && !/^!\[/.test(l) && !/^[-*•]\s+/.test(l) && !/^\d+[.)]\s+/.test(l));
    if (firstLine) {
      const cleanedFirst = firstLine.replace(/^#+\s*/, "").replace(/^\*\*|\*\*$/g, "").trim();
      if (cleanedFirst.length >= 8 && cleanedFirst.length <= 120 && !/:$/.test(cleanedFirst)) {
        titleLine = cleanedFirst;
        promotedFirstLine = firstLine;
      }
    }
  }

  const slugLine = pickField("Slug|URL Slug|Permalink");
  const categoryLine = pickField("Category|Topic");
  const keywordsLine = pickField("Keywords?|Tags?|Target Keywords?");
  const metaTitleLine = pickField("Meta Title|SEO Title");
  const metaDescLine = pickField("Meta Description|SEO Description");
  const summaryLine = pickField("Summary|Excerpt|Short Summary|Quick Summary");
  const coverImageLine = safeMediaUrl(pickField("Cover Image|Featured Image|Image URL|Image"));
  const coverAltLine = pickField("Cover Alt|Image Alt|Alt Text");
  const ctaHeading = pickField("CTA Heading|CTA Title");
  const ctaText = pickField("CTA Text|CTA Description|CTA Line");
  const ctaButton = pickField("CTA Button|CTA Label");

  if (coverImageLine) {
    data.image_url = coverImageLine;
    detected.push("Cover Image");
  }
  if (coverAltLine) data.cover_alt = coverAltLine;

  if (titleLine) {
    data.title = titleLine;
    detected.push("Title");
    data.slug = slugLine ? slugify(slugLine) : slugify(data.title);
  }

  if (categoryLine) {
    const normalized = normalizeCategorySlug(categoryLine);
    if (normalized) {
      data.category = normalized;
      detected.push("Category");
    }
  } else if (data.title) {
    const inferred = normalizeCategorySlug(data.title);
    if (inferred) data.category = inferred;
  }

  if (keywordsLine) {
    data.keywords = keywordsLine.split(/[,;|]/).map((s) => s.trim()).filter(Boolean);
  }
  if (metaTitleLine) data.meta_title = metaTitleLine;
  if (metaDescLine) data.meta_description = metaDescLine;
  if (summaryLine) {
    data.excerpt = summaryLine;
    detected.push("Summary");
  }
  if (data.meta_title || data.meta_description || data.keywords?.length) {
    detected.push("SEO Meta");
  }

  if (ctaHeading || ctaText || ctaButton) {
    data.cta = {
      heading: ctaHeading || "Ready to grow with us?",
      text: ctaText || "Book a free strategy call with our team.",
      buttonLabel: ctaButton || "Start a project",
      buttonLink: "/contact",
    };
    detected.push("CTA");
  }

  // Extract FAQs across multiple formats (Q:/A:, Q1./A1., ### Q?, and plain Q?\nA inside FAQ section)
  const faqHeaderMatch = raw.match(
    /(?:^|\n)(?:#{1,4}\s*|\*\*)?(?:FAQs?|Frequently Asked Questions)(?:\*\*)?:?\s*\n([\s\S]+)$/i
  );
  const faqSource = faqHeaderMatch ? faqHeaderMatch[1] : raw;
  const faqs = parseFaqsBlock(faqSource);

  if (faqs.length) {
    data.faqs = faqs;
    detected.push(`FAQs (${faqs.length})`);
  }

  let bodyText = "";
  const bodyMarker = raw.match(
    /(?:^|\n)(?:#{1,3}\s*|\*\*)?Body(?:\*\*)?:\s*\n([\s\S]+?)(?=\n+(?:#{1,4}\s*|\*\*)?(?:FAQs?|Frequently Asked Questions)(?:\*\*)?:?\s*\n|$)/i
  );

  if (bodyMarker) {
    bodyText = bodyMarker[1].trim();
  } else {
    bodyText = raw
      .replace(
        /^(?:[-*]\s*)?(?:\*\*)?(?:Title|Headline|Blog Title|Slug|URL Slug|Permalink|Category|Topic|Keywords?|Tags?|Target Keywords?|Meta Title|SEO Title|Meta Description|SEO Description|Summary|Excerpt|Short Summary|Quick Summary|Cover Image|Featured Image|Image URL|Image|Cover Alt|Image Alt|Alt Text|CTA Heading|CTA Title|CTA Text|CTA Description|CTA Line|CTA Button|CTA Label)(?:\*\*)?\s*:.*$/gim,
        ""
      )
      .replace(
        /(?:^|\n)(?:#{1,4}\s*|\*\*)?(?:FAQs?|Frequently Asked Questions)(?:\*\*)?:?\s*\n[\s\S]*$/i,
        ""
      )
      .replace(/^(?:#{1,3}\s*|\*\*)?Body(?:\*\*)?:\s*$/gim, "")
      .trim();

    // Remove promoted untagged first title line so it doesn't repeat in the article body
    if (promotedFirstLine) {
      const lines = bodyText.split("\n");
      const idx = lines.findIndex((l) => l.trim() === promotedFirstLine);
      if (idx !== -1 && idx <= 2) {
        lines.splice(idx, 1);
        bodyText = lines.join("\n").trim();
      }
    }
  }

  if (bodyText) {
    // Convert bare image URLs on their own line into Markdown images so plain text images render cleanly!
    bodyText = bodyText
      .replace(/^[ \t]*(https?:\/\/\S+\.(?:png|jpe?g|webp|gif|avif)(?:\?\S*)?)[ \t]*$/gim, "![]($1)")
      // Promote standalone "Conclusion" heading line in plain text to ## Conclusion for dark closing band
      .replace(/^[ \t]*(?:\*\*)?Conclusion(?:\*\*)?[ \t]*$/gim, "## Conclusion");

    const converted = markdownToSimpleHtml(bodyText);
    const norm = sanitizeAndNormalizeHtml(converted, data.title || "");
    data.content = norm.html || converted;
    imageCount = norm.images.length;
    if (imageCount > 0) detected.push(`Images (${imageCount})`);
    if (!data.image_url && norm.images[0]?.src) {
      data.image_url = norm.images[0].src;
      if (!data.cover_alt && norm.images[0].alt) data.cover_alt = norm.images[0].alt;
      detected.push("Cover Image");
    }
    detected.push("Body");

    if (!data.excerpt) {
      const plain = htmlToText(data.content).replace(/\s+/g, " ").trim();
      if (plain.length > 40) {
        data.excerpt = plain.slice(0, 165).replace(/\s+\S*$/, "");
      }
    }
    if (!data.keywords?.length) {
      const autoKw = generateKeywordsFromArticle(data, [], 6);
      if (autoKw.length) data.keywords = autoKw;
    }
    if (data.faqs?.length) {
      data.schema_json = generateFaqJsonLd(data.faqs);
    }
  }

  return { detected, data, mode: "markdown", imageCount };
}

export async function importArticleFile(file) {
  const name = (file?.name || "").toLowerCase();
  if (name.endsWith(".html") || name.endsWith(".htm") || name.endsWith(".md") || name.endsWith(".markdown") || name.endsWith(".txt")) {
    const text = await file.text();
    const res = parseSmartPaste(text);
    return res.data;
  }
  if (name.endsWith(".pdf")) {
    const buf = await file.arrayBuffer();
    const raw = new TextDecoder("latin1").decode(buf);
    const strings = [];
    const re = /\(([^()\\]{4,200})\)/g;
    let match;
    while ((match = re.exec(raw)) !== null) {
      const cleaned = match[1].replace(/[^\x20-\x7E]/g, " ").trim();
      if (cleaned.length >= 4) strings.push(cleaned);
    }
    const extracted = strings.join(" ").replace(/\s+/g, " ").trim();
    return {
      title: file.name.replace(/\.pdf$/i, "").replace(/[-_]+/g, " "),
      content: extracted
        ? `<p>${extracted}</p>`
        : "<p>Paste your PDF article text here (scanned PDFs cannot be extracted automatically in browser).</p>",
    };
  }
  throw new Error("Supported formats: .html, .md, .txt, or .pdf");
}
