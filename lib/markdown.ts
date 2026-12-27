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
  h2: new Set(["id"]),
  h3: new Set(["id"]),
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

export function headingIdFromText(text: string): string {
  return text
    .replace(/<[^>]+>/g, "")
    .toLowerCase()
    .replace(/&[a-z]+;/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

export function extractMarkdownHeadings(markdown: string, level: 2 | 3 = 2): { id: string; text: string }[] {
  const pattern = level === 2 ? /^##\s+(.+)$/gm : /^###\s+(.+)$/gm
  const seen = new Map<string, number>()
  const headings: { id: string; text: string }[] = []
  let match: RegExpExecArray | null
  while ((match = pattern.exec(markdown))) {
    const text = match[1].replace(/[*_`]/g, "").trim()
    const base = headingIdFromText(text) || "section"
    const count = seen.get(base) ?? 0
    seen.set(base, count + 1)
    headings.push({ id: count === 0 ? base : `${base}-${count + 1}`, text })
  }
  return headings
}

function addHeadingIds(html: string): string {
  const seen = new Map<string, number>()
  return html.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_full, level: string, inner: string) => {
    const base = headingIdFromText(inner) || "section"
    const count = seen.get(`${level}-${base}`) ?? 0
    seen.set(`${level}-${base}`, count + 1)
    const id = count === 0 ? base : `${base}-${count + 1}`
    return `<h${level} id="${id}">${inner}</h${level}>`
  })
}

/** Convert Markdown to HTML, then keep only a small allowlist of tags and attributes. */
export function markdownToSafeHtml(markdown: string): string {
  const raw = marked.parse(markdown, { async: false, gfm: true, breaks: false }) as string
  return sanitizeHtml(addHeadingIds(raw))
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
