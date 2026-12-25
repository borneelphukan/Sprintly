const ALLOWED_TAGS = new Set([
  "p",
  "br",
  "ul",
  "ol",
  "li",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "a",
  "div",
  "span",
  "blockquote",
  "pre",
  "code",
  "hr",
]);

export function formatJobDescriptionHtml(input?: string | null): string {
  if (!input) return "";

  // Decode common entities first so we can detect tags.
  let html = input;

  // If it looks like plain text (no tags), preserve line breaks.
  const hasTags = /<\/?[a-z][\s\S]*>/i.test(html);
  if (!hasTags) {
    return escapeHtml(html).replace(/\n/g, "<br />");
  }

  // Remove scripts/styles and comments.
  html = html.replace(/<!--[\s\S]*?-->/g, "");
  html = html.replace(/<\s*(script|style|iframe|object|embed|form)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, "");
  html = html.replace(/<\s*(script|style|iframe|object|embed|form)[^>]*\/?\s*>/gi, "");

  // Sanitize tags/attributes.
  html = html.replace(/<\/?([a-z0-9]+)([^>]*)>/gi, (match, tagName: string, attrs: string) => {
    const tag = tagName.toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) {
      // Drop unknown tags but keep their inner text by removing the tag only.
      return "";
    }

    const isClosing = /^<\//.test(match);
    if (isClosing) return `</${tag}>`;
    if (tag === "br" || tag === "hr") return `<${tag} />`;

    if (tag === "a") {
      const hrefMatch = attrs.match(/\shref\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const hrefRaw = (hrefMatch?.[2] ?? hrefMatch?.[3] ?? hrefMatch?.[4] ?? "").trim();
      const safeHref = sanitizeUrl(hrefRaw);
      if (safeHref) {
        return `<a href="${escapeAttr(safeHref)}" target="_blank" rel="noreferrer noopener" class="text-brand underline">`;
      }
      return "<span>";
    }

    return `<${tag}>`;
  });

  // Clean up empty anchors/spans leftovers a bit
  html = html.replace(/<span>\s*<\/span>/gi, "");

  return html.trim();
}

export function stripHtml(input?: string | null): string {
  if (!input) return "";
  return input
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<\s*(script|style)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/\s+/g, " ")
    .trim();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeAttr(value: string): string {
  return escapeHtml(value).replace(/`/g, "&#96;");
}

function sanitizeUrl(url: string): string {
  if (!url) return "";
  const trimmed = url.trim();
  if (trimmed.startsWith("#")) return trimmed;
  try {
    const parsed = new URL(trimmed, "https://example.com");
    if (["http:", "https:", "mailto:"].includes(parsed.protocol)) return trimmed;
  } catch {
    // ignore
  }
  return "";
}
