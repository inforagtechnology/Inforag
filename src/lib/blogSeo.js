import { htmlToText } from "../components/BlogContent.jsx";

export const GPT_BLOG_PROMPT = `Write a comprehensive, SEO-optimized blog article in clean HTML for Inforag Technology (AI Automation, Digital Marketing, SEO, Web Design & Dev).

Return EXACTLY in this structure:
Title: <Clear, compelling headline under 65 characters>
Slug: <lowercase-hyphen-slug>
Category: <ai-automation | digital-marketing | local-seo | seo | social-media | web-design-dev>
Keywords: <comma-separated 5-8 target keywords>
Meta Title: <50-60 chars>
Meta Description: <140-158 chars>
Summary: <2-sentence executive summary>
CTA Heading: <Short closing call-to-action heading>
CTA Text: <1-sentence supporting line>
CTA Button: <2-4 word button label>

Body:
<p>Engaging opening paragraph...</p>
<h2>Main Section Heading</h2>
<p>Practical guidance with examples...</p>
<h3>Sub-section Heading</h3>
<ul><li>Actionable bullet point</li></ul>
<table><thead><tr><th>Option</th><th>Best For</th><th>Impact</th></tr></thead><tbody><tr><td>...</td><td>...</td><td>...</td></tr></tbody></table>
<h2>Conclusion</h2>
<p>Clear summary and next step.</p>

FAQs:
Q: Question one?
A: Concise, helpful answer one.
Q: Question two?
A: Concise, helpful answer two.`;

export function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function estimateReadingTime(post) {
  const override = String(post?.reading_time_override || "").trim();
  if (override) return override;
  const text = `${htmlToText(post?.title || "")} ${htmlToText(post?.excerpt || "")} ${htmlToText(post?.content || "")}`;
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 180))} min read`;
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
  const hasConclusion = /<h2[^>]*>\s*conclusion\s*<\/h2>/i.test(post?.content || "") || /^##\s+conclusion\s*$/im.test(post?.content || "");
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
    { label: "Primary keyword in title/body", ok: Boolean(primaryKw) && `${title} ${bodyText}`.toLowerCase().includes(primaryKw), weight: 8 },
    { label: "Article depth (300+ words)", ok: words >= 300, weight: 10 },
    { label: "Structured H2 headings", ok: hasH2, weight: 6 },
    { label: "Conclusion closing band (H2: Conclusion)", ok: hasConclusion, weight: 4 },
    { label: "FAQs for schema (1+)", ok: faqs.length >= 1, weight: 4 },
  ];

  const score = checks.reduce((sum, c) => sum + (c.ok ? c.weight : 0), 0);
  return { score, words, checks };
}

export function autoOptimizeSeo(post) {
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
      : descSource.slice(0, 155).replace(/\s+\S*$/, "");

  let nextKeywords = Array.isArray(post.keywords) ? post.keywords.filter(Boolean) : [];
  if (nextKeywords.length < 3) {
    const stop = new Set(["the", "and", "for", "with", "that", "this", "from", "your", "into", "how", "what", "why", "are", "was", "have", "will", "can", "all", "our", "more", "best", "guide"]);
    const freq = new Map();
    `${cleanTitle} ${cleanExcerpt} ${cleanBody}`
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 4 && !stop.has(w))
      .forEach((w) => freq.set(w, (freq.get(w) || 0) + 1));
    const derived = [...freq.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([w]) => w);
    nextKeywords = [...new Set([...nextKeywords, ...derived])].slice(0, 8);
  }

  return {
    ...post,
    slug: nextSlug,
    cover_alt: post.cover_alt || cleanTitle,
    meta_title: nextMetaTitle,
    meta_description: nextMetaDesc,
    canonical_url: post.canonical_url || `https://inforag.com/blog/${post.category || "ai-automation"}/${nextSlug}`,
    keywords: nextKeywords,
    excerpt: cleanExcerpt || descSource.slice(0, 160),
    reading_time_override: post.reading_time_override || estimateReadingTime(post),
  };
}

function markdownToSimpleHtml(md) {
  const lines = String(md || "").replace(/\r\n/g, "\n").split("\n");
  const out = [];
  let inList = false;

  const closeList = () => {
    if (inList) {
      out.push("</ul>");
      inList = false;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      closeList();
      continue;
    }
    const inline = (s) =>
      s
        .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
        .replace(/\*(.+?)\*/g, "<em>$1</em>")
        .replace(/`([^`]+)`/g, "<code>$1</code>")
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');

    if (/^###\s+/.test(line)) {
      closeList();
      out.push(`<h3>${inline(line.replace(/^###\s+/, ""))}</h3>`);
    } else if (/^##\s+/.test(line)) {
      closeList();
      out.push(`<h2>${inline(line.replace(/^##\s+/, ""))}</h2>`);
    } else if (/^#\s+/.test(line)) {
      closeList();
      out.push(`<h1>${inline(line.replace(/^#\s+/, ""))}</h1>`);
    } else if (/^[-*]\s+/.test(line)) {
      if (!inList) {
        out.push("<ul>");
        inList = true;
      }
      out.push(`<li>${inline(line.replace(/^[-*]\s+/, ""))}</li>`);
    } else if (/^>\s+/.test(line)) {
      closeList();
      out.push(`<blockquote>${inline(line.replace(/^>\s+/, ""))}</blockquote>`);
    } else {
      closeList();
      out.push(`<p>${inline(line)}</p>`);
    }
  }
  closeList();
  return out.join("\n");
}

export function parseSmartPaste(rawInput) {
  const raw = String(rawInput || "").trim();
  if (!raw) return { detected: [], data: {} };

  const detected = [];
  const data = {};

  const pickMeta = (patterns) => {
    for (const re of patterns) {
      const m = raw.match(re);
      if (m?.[1]?.trim()) return m[1].trim();
    }
    return "";
  };

  // Extract metadata lines
  const titleLine = pickMeta([/^Title:\s*(.+)$/im, /^#\s+(.+)$/m]);
  const slugLine = pickMeta([/^Slug:\s*(.+)$/im]);
  const categoryLine = pickMeta([/^Category:\s*(.+)$/im]);
  const keywordsLine = pickMeta([/^Keywords?:\s*(.+)$/im]);
  const metaTitleLine = pickMeta([/^Meta Title:\s*(.+)$/im]);
  const metaDescLine = pickMeta([/^Meta Description:\s*(.+)$/im]);
  const summaryLine = pickMeta([/^Summary:\s*(.+)$/im, /^Excerpt:\s*(.+)$/im]);
  const ctaHeading = pickMeta([/^CTA Heading:\s*(.+)$/im]);
  const ctaText = pickMeta([/^CTA Text:\s*(.+)$/im]);
  const ctaButton = pickMeta([/^CTA Button:\s*(.+)$/im]);

  // Extract HTML <title> / <meta> if pasted raw HTML
  let bodyCandidate = raw;
  const isHtmlDoc = /<(html|body|article|h[1-3]|p|ul|ol|table)\b/i.test(raw);
  if (isHtmlDoc) {
    const doc = new DOMParser().parseFromString(raw, "text/html");
    const docTitle = doc.querySelector("title")?.textContent?.trim() || doc.querySelector("h1")?.textContent?.trim() || "";
    const docMetaDesc = doc.querySelector('meta[name="description"]')?.getAttribute("content")?.trim() || "";
    const docMetaKw = doc.querySelector('meta[name="keywords"]')?.getAttribute("content")?.trim() || "";
    if (!titleLine && docTitle) data.title = docTitle;
    if (!metaDescLine && docMetaDesc) data.meta_description = docMetaDesc;
    if (!keywordsLine && docMetaKw) data.keywords = docMetaKw.split(",").map((s) => s.trim()).filter(Boolean);
    const articleEl = doc.querySelector("article") || doc.body;
    bodyCandidate = articleEl?.innerHTML?.trim() || raw;
  }

  if (titleLine) data.title = titleLine;
  if (data.title) {
    detected.push("Title");
    data.slug = slugLine ? slugify(slugLine) : slugify(data.title);
  }
  if (categoryLine) data.category = slugify(categoryLine);
  if (keywordsLine) data.keywords = keywordsLine.split(",").map((s) => s.trim()).filter(Boolean);
  if (metaTitleLine || metaDescLine || data.keywords?.length) detected.push("SEO Meta");
  if (metaTitleLine) data.meta_title = metaTitleLine;
  if (metaDescLine) data.meta_description = metaDescLine;
  if (summaryLine) data.excerpt = summaryLine;

  if (ctaHeading || ctaText || ctaButton) {
    data.cta = {
      heading: ctaHeading || "Ready to grow with us?",
      text: ctaText || "Book a free strategy call with our team.",
      buttonLabel: ctaButton || "Start a project",
      buttonLink: "/contact",
    };
    detected.push("CTA");
  }

  // Extract FAQs (Q: / A: pairs)
  const faqBlockMatch = raw.match(/(?:^|\n)FAQs?:\s*\n([\s\S]+)$/i);
  const faqSource = faqBlockMatch ? faqBlockMatch[1] : raw;
  const faqs = [];
  const qaRegex = /Q:\s*(.+?)\n+A:\s*([\s\S]+?)(?=\n+Q:|\n*$)/gi;
  let m;
  while ((m = qaRegex.exec(faqSource)) !== null) {
    faqs.push({ question: m[1].trim(), answer: m[2].trim() });
  }
  if (faqs.length) {
    data.faqs = faqs;
    detected.push(`FAQs (${faqs.length})`);
  }

  // Extract Body section cleanly
  let bodyText = bodyCandidate;
  const bodyMarker = raw.match(/(?:^|\n)Body:\s*\n([\s\S]+?)(?=\n+FAQs?:\s*\n|$)/i);
  if (bodyMarker) {
    bodyText = bodyMarker[1].trim();
  } else if (!isHtmlDoc) {
    bodyText = raw
      .replace(/^(Title|Slug|Category|Keywords?|Meta Title|Meta Description|Summary|Excerpt|CTA Heading|CTA Text|CTA Button):.*$/gim, "")
      .replace(/(?:^|\n)FAQs?:\s*\n[\s\S]*$/i, "")
      .trim();
  }

  if (bodyText) {
    data.content = /<(p|h[1-6]|ul|ol|table|blockquote|pre)\b/i.test(bodyText)
      ? bodyText
      : markdownToSimpleHtml(bodyText);
    detected.push("Body");
  }

  return { detected, data };
}

export async function importArticleFile(file) {
  const name = (file?.name || "").toLowerCase();
  if (name.endsWith(".html") || name.endsWith(".htm")) {
    const text = await file.text();
    return parseSmartPaste(text).data;
  }
  if (name.endsWith(".md") || name.endsWith(".markdown") || name.endsWith(".txt")) {
    const text = await file.text();
    return parseSmartPaste(text).data;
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
      content: extracted ? `<p>${extracted}</p>` : "<p>Paste your PDF article text here (scanned PDFs cannot be extracted automatically in browser).</p>",
    };
  }
  throw new Error("Supported formats: .html, .md, .txt, or .pdf");
}
