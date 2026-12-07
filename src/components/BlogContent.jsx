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

const OMIT_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "SVG", "IFRAME"]);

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

export default function BlogContent({ content, className = "" }) {
  return <div className={`whitespace-pre-line ${className}`}>{htmlToText(content)}</div>;
}
