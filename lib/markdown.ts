import { marked } from "marked"

const ALLOWED_TAGS = new Set([
  "p",
  "h1",
  "h2",
  "h3",
  "h4",
  "ul",
  "ol",
  "li",
  "a",
  "strong",
  "em",
  "code",
  "pre",
  "blockquote",
  "hr",
  "br",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
])

const ALLOWED_ATTRS: Record<string, Set<string>> = {
  a: new Set(["href", "title", "rel", "target"]),
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

function isSafeHref(href: string): boolean {
  const trimmed = href.trim()
  if (trimmed.startsWith("/") || trimmed.startsWith("#") || trimmed.startsWith("mailto:") || trimmed.startsWith("tel:")) {
    return true
  }
  try {
    const url = new URL(trimmed)
    return url.protocol === "https:" || url.protocol === "http:"
  } catch {
    return false
  }
}

/** Convert Markdown to HTML, then keep only a small allowlist of tags and attributes. */
export function markdownToSafeHtml(markdown: string): string {
  const raw = marked.parse(markdown, { async: false, gfm: true, breaks: false }) as string
  return sanitizeHtml(raw)
}

export function sanitizeHtml(html: string): string {
  return html.replace(/<\/?([a-zA-Z0-9]+)([^>]*)>/g, (full, tagName: string, attrs: string) => {
    const tag = tagName.toLowerCase()
    const closing = full.startsWith("</")
    if (!ALLOWED_TAGS.has(tag)) {
      return ""
    }
    if (closing) {
      return `</${tag}>`
    }
    if (tag === "br" || tag === "hr") {
      return `<${tag} />`
    }
    const allowed = ALLOWED_ATTRS[tag]
    if (!allowed) {
      return `<${tag}>`
    }
    const kept: string[] = []
    const attrPattern = /([a-zA-Z:_-]+)\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/g
    let match: RegExpExecArray | null
    while ((match = attrPattern.exec(attrs))) {
      const name = match[1].toLowerCase()
      const value = match[3] ?? match[4] ?? match[5] ?? ""
      if (!allowed.has(name)) continue
      if (name === "href" && !isSafeHref(value)) continue
      if (name === "target" && value !== "_blank") continue
      kept.push(`${name}="${escapeHtml(value)}"`)
    }
    if (tag === "a" && kept.some((item) => item.startsWith('href="http'))) {
      if (!kept.some((item) => item.startsWith("rel="))) {
        kept.push('rel="noopener noreferrer"')
      }
    }
    return kept.length > 0 ? `<${tag} ${kept.join(" ")}>` : `<${tag}>`
  })
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}
