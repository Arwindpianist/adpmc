import { marked, type Token, type Tokens } from "marked"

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
  "div",
  "span",
])

const ALLOWED_ATTRS: Record<string, Set<string>> = {
  a: new Set(["href", "title", "rel", "target"]),
  h2: new Set(["id"]),
  h3: new Set(["id"]),
  ul: new Set(["class", "role"]),
  li: new Set(["class"]),
  strong: new Set(["class"]),
  div: new Set(["class", "role"]),
  span: new Set(["class", "aria-hidden"]),
  blockquote: new Set(["class"]),
  p: new Set(["class"]),
}

/** Only classes produced by this renderer survive sanitizing. */
const GENERATED_CLASSES = new Set([
  "article-features",
  "article-feature",
  "article-feature-label",
  "article-feature-body",
  "article-callout",
  "article-callout-note",
  "article-callout-tip",
  "article-callout-quote",
  "article-callout-label",
  "article-callout-icon",
  "article-callout-body",
])

const CALLOUTS = {
  NOTE: { className: "article-callout-note", label: "Note" },
  TIP: { className: "article-callout-tip", label: "Tip" },
  QUOTE: { className: "article-callout-quote", label: "Quote" },
} as const

const FEATURE_MIN_CHARS = 80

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

function addHeadingIds(html: string, seen: Map<string, number>): string {
  return html.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_full, level: string, inner: string) => {
    const base = headingIdFromText(inner) || "section"
    const count = seen.get(`${level}-${base}`) ?? 0
    seen.set(`${level}-${base}`, count + 1)
    const id = count === 0 ? base : `${base}-${count + 1}`
    return `<h${level} id="${id}">${inner}</h${level}>`
  })
}

function decodeEntities(value: string): string {
  return value
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
}

function plainText(html: string): string {
  return decodeEntities(html.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim()
}

/** Remove attributes from raw HTML so authors cannot reuse generated classes. */
function stripRawHtml(tokens: Token[]): void {
  marked.walkTokens(tokens, (token) => {
    if (token.type !== "html") return
    const html = token as { text: string }
    html.text = html.text.replace(/<(ul|li|strong|div|span|blockquote|p)\b[^>]*>/gi, "<$1>")
  })
}

function renderInline(tokens: Token[]): string {
  return marked.Parser.parseInline(tokens, { gfm: true })
}

function renderTokens(tokens: Token[]): string {
  return marked.parser(tokens, { gfm: true, breaks: false })
}

function renderFeatureList(list: Tokens.List): string | null {
  if (list.ordered || list.items.length < 2) return null
  const rows: string[] = []
  for (const item of list.items) {
    if (item.task) return null
    const [first, ...rest] = item.tokens
    if (!first || (first.type !== "text" && first.type !== "paragraph")) return null
    const inline = (first as Tokens.Text).tokens ?? []
    const [label, ...after] = inline
    if (!label || label.type !== "strong") return null
    let labelInner = renderInline((label as Tokens.Strong).tokens)
    let bodyHtml = renderInline(after).trimStart()
    if (!/[.:]$/.test(plainText(labelInner))) {
      // Also accept the punctuation sitting just outside the bold run.
      const trailing = bodyHtml.match(/^[.:]/)
      if (!trailing) return null
      labelInner += trailing[0]
      bodyHtml = bodyHtml.slice(1).trimStart()
    }
    const restHtml = rest.length > 0 ? renderTokens(rest) : ""
    if (!plainText(bodyHtml + restHtml)) return null
    if (plainText(`${labelInner} ${bodyHtml} ${restHtml}`).length < FEATURE_MIN_CHARS) return null
    rows.push(
      `<li class="article-feature"><strong class="article-feature-label">${labelInner}</strong> <div class="article-feature-body">${bodyHtml}${restHtml}</div></li>`
    )
  }
  return `<ul class="article-features" role="list">${rows.join("")}</ul>\n`
}

function renderCallout(quote: Tokens.Blockquote): string | null {
  const match = quote.text.match(/^\[!(NOTE|TIP|QUOTE)\][ \t]*(?:\n|$)/i)
  if (!match) return null
  const callout = CALLOUTS[match[1].toUpperCase() as keyof typeof CALLOUTS]
  const inner = marked.lexer(quote.text.slice(match[0].length), { gfm: true, breaks: false })
  stripRawHtml(inner)
  const body = renderTokens(inner)
  const label = `<p class="article-callout-label"><span class="article-callout-icon" aria-hidden="true"></span>${callout.label}</p>`
  const content = `${label}<div class="article-callout-body">${body}</div>`
  if (callout.className === "article-callout-quote") {
    return `<blockquote class="article-callout ${callout.className}">${content}</blockquote>\n`
  }
  return `<div class="article-callout ${callout.className}" role="note">${content}</div>\n`
}

function renderBlocks(markdown: string): { html: string; headings: { id: string; text: string }[] } {
  const tokens = marked.lexer(markdown, { gfm: true, breaks: false })
  stripRawHtml(tokens)
  const seen = new Map<string, number>()
  const headings: { id: string; text: string }[] = []
  const raw = tokens
    .map((token) => {
      let block: string
      if (token.type === "list") block = renderFeatureList(token as Tokens.List) ?? renderTokens([token])
      else if (token.type === "blockquote") block = renderCallout(token as Tokens.Blockquote) ?? renderTokens([token])
      else block = renderTokens([token])
      block = addHeadingIds(block, seen)
      if (token.type === "heading" && (token as Tokens.Heading).depth === 2) {
        const match = block.match(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/)
        if (match) headings.push({ id: match[1], text: plainText(match[2]) })
      }
      return block
    })
    .join("")
  return { html: sanitizeHtml(raw), headings }
}

/** Convert Markdown to HTML, then keep only a small allowlist of tags and attributes. */
export function markdownToSafeHtml(markdown: string): string {
  return renderBlocks(markdown).html
}

export type ArticleSignOff = {
  closing: string
  name: string
  role: string | null
}

export type RenderedArticle = {
  html: string
  headings: { id: string; text: string }[]
  signOff: ArticleSignOff | null
}

const DEFAULT_ROLES: Record<string, string> = {
  "arwin kumar": "Founder, Arwindpianist Multimedia & Consulting",
}

function cleanInline(value: string): string {
  return value.replace(/[*_`]/g, "").replace(/\s+/g, " ").trim()
}

/** Split a trailing "Warm regards," sign-off off the Markdown source. */
export function extractSignOff(markdown: string): { body: string; signOff: ArticleSignOff | null } {
  const source = markdown.replace(/\r\n?/g, "\n").trim()
  const match = source.match(
    /(?:^|\n[ \t]*\n)[ \t]*((?:warm |best |kind )?regards,)[ \t]*\n(?:[ \t]*\n)?[ \t]*(\*\*|__)([^\n*_]{2,60}?)\2[ \t]*,?(?:(?:[ \t]*\n(?:[ \t]*\n)?|[ \t]+[–—-][ \t]+|[ \t]+)([^\n]{1,100}))?$/i
  )
  if (!match || match.index === undefined) return { body: source, signOff: null }
  const name = cleanInline(match[3])
  const writtenRole = match[4] ? cleanInline(match[4]) : ""
  if (!name || /^[#>\-|]/.test(writtenRole)) return { body: source, signOff: null }
  return {
    body: source.slice(0, match.index).trim(),
    signOff: {
      closing: match[1],
      name,
      role: writtenRole || DEFAULT_ROLES[name.toLowerCase()] || null,
    },
  }
}

/** Shared renderer for the public article and the admin preview. */
export function renderArticle(markdown: string): RenderedArticle {
  const { body, signOff } = extractSignOff(markdown)
  const rendered = renderBlocks(body)
  const html = rendered.html
    .replace(/^\s*<h1>[\s\S]*?<\/h1>/, "")
    // The page title is the only h1.
    .replace(/<h1>([\s\S]*?)<\/h1>/g, "<h3>$1</h3>")
  return { html, headings: rendered.headings, signOff }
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
      if (name === "class" && !value.split(/\s+/).every((item) => GENERATED_CLASSES.has(item))) continue
      if (name === "role" && value !== "list" && value !== "note") continue
      if (name === "aria-hidden" && value !== "true") continue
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
