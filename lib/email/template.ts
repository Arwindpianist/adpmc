import { marked } from "marked"

import { sanitizeHtml } from "@/lib/markdown"
import { companyEmail, siteName, siteUrl } from "@/lib/site-seo"

const C = {
  bg: "#f6f1e8",
  card: "#fffaf3",
  text: "#3d3832",
  heading: "#1c1915",
  muted: "#5c564e",
  teal: "#0f6b66",
  border: "#e4dccf",
}
const FONT = "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"

export type EmailContent = {
  subject: string
  previewText?: string
  bodyMarkdown: string
  button?: { label: string; url: string } | null
  unsubscribeUrl?: string | null
}

export function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
}

const TAG_STYLES: Record<string, string> = {
  p: `margin:0 0 16px;font-family:${FONT};font-size:16px;line-height:26px;color:${C.text};`,
  h1: `margin:24px 0 12px;font-family:${FONT};font-size:24px;line-height:30px;font-weight:600;color:${C.heading};`,
  h2: `margin:24px 0 12px;font-family:${FONT};font-size:21px;line-height:28px;font-weight:600;color:${C.heading};`,
  h3: `margin:20px 0 10px;font-family:${FONT};font-size:18px;line-height:25px;font-weight:600;color:${C.heading};`,
  h4: `margin:18px 0 8px;font-family:${FONT};font-size:16px;line-height:24px;font-weight:600;color:${C.heading};`,
  ul: `margin:0 0 16px;padding:0 0 0 22px;font-family:${FONT};font-size:16px;line-height:26px;color:${C.text};`,
  ol: `margin:0 0 16px;padding:0 0 0 22px;font-family:${FONT};font-size:16px;line-height:26px;color:${C.text};`,
  li: "margin:0 0 6px;",
  a: `color:${C.teal};text-decoration:underline;`,
  strong: `font-weight:600;color:${C.heading};`,
  blockquote: `margin:0 0 16px;padding:12px 16px;border-left:4px solid ${C.teal};background-color:${C.bg};`,
  code: `font-family:Consolas,Menlo,monospace;font-size:14px;background-color:${C.bg};`,
  pre: `margin:0 0 16px;padding:12px;background-color:${C.bg};white-space:pre-wrap;`,
  hr: `border:0;border-top:1px solid ${C.border};margin:24px 0;`,
  table: `border-collapse:collapse;margin:0 0 16px;font-family:${FONT};font-size:14px;color:${C.text};`,
  th: `border:1px solid ${C.border};padding:6px 10px;text-align:left;`,
  td: `border:1px solid ${C.border};padding:6px 10px;`,
}

function renderBody(markdown: string): string {
  const raw = marked.parse(markdown, { gfm: true, breaks: true, async: false }) as string
  return sanitizeHtml(raw).replace(/<([a-z0-9]+)([^>]*?)(\s*\/)?>/g, (full, tag: string, attrs: string, selfClose?: string) => {
    const style = TAG_STYLES[tag]
    if (!style) return full
    let nextAttrs = attrs
    if (tag === "a") {
      nextAttrs = attrs.replace(/href="(\/(?!\/)[^"]*)"/, `href="${siteUrl}$1"`)
    }
    return `<${tag}${nextAttrs} style="${style}"${selfClose ? " /" : ""}>`
  })
}

function renderButton(label: string, url: string): string {
  const href = escapeHtml(url)
  const text = escapeHtml(label)
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0 8px;"><tr><td align="center" bgcolor="${C.teal}" style="border-radius:24px;background-color:${C.teal};"><a href="${href}" target="_blank" style="display:inline-block;padding:13px 28px;font-family:${FONT};font-size:16px;line-height:20px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:24px;">${text}</a></td></tr></table>`
}

function markdownToText(markdown: string): string {
  return markdown
    .replace(/\r\n?/g, "\n")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\(([^)\s]+)[^)]*\)/g, (_m, label: string, href: string) => {
      const url = href.startsWith("/") ? `${siteUrl}${href}` : href
      return label === url ? url : `${label} (${url})`
    })
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^>\s?/gm, "")
    .replace(/(\*\*|__)(.+?)\1/g, "$2")
    .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1$2")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

export function renderEmail(content: EmailContent): { html: string; text: string } {
  const preview = content.previewText?.trim() ?? ""
  const button = content.button ? renderButton(content.button.label, content.button.url) : ""
  const unsubscribe = content.unsubscribeUrl
    ? `<br /><a href="${escapeHtml(content.unsubscribeUrl)}" style="color:${C.muted};text-decoration:underline;">Unsubscribe from these emails</a>`
    : ""

  const html = `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="x-apple-disable-message-reformatting" />
<meta name="color-scheme" content="light" />
<meta name="supported-color-schemes" content="light" />
<title>${escapeHtml(content.subject)}</title>
<!--[if mso]><style>body,table,td,p,a,h1,h2,h3,h4,li{font-family:Arial,Helvetica,sans-serif !important;}</style><![endif]-->
</head>
<body style="margin:0;padding:0;background-color:${C.bg};">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:${C.bg};">${escapeHtml(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.bg}" style="background-color:${C.bg};">
<tr><td align="center" style="padding:24px 12px;">
<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
<tr><td style="padding:0 8px 16px;font-family:${FONT};font-size:15px;line-height:20px;font-weight:600;color:${C.teal};">${escapeHtml(siteName)}</td></tr>
<tr><td bgcolor="${C.card}" style="background-color:${C.card};border:1px solid ${C.border};border-top:4px solid ${C.teal};border-radius:16px;padding:32px 28px;">
${renderBody(content.bodyMarkdown)}
${button}
</td></tr>
<tr><td style="padding:20px 8px 0;font-family:${FONT};font-size:13px;line-height:21px;color:${C.muted};">
${escapeHtml(siteName)}<br />
<a href="mailto:${companyEmail}" style="color:${C.muted};text-decoration:underline;">${companyEmail}</a>${unsubscribe}
</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr>
</table>
</body>
</html>`

  const parts = [markdownToText(content.bodyMarkdown)]
  if (content.button) parts.push(`${content.button.label}: ${content.button.url}`)
  const footer = [`--`, siteName, companyEmail]
  if (content.unsubscribeUrl) footer.push(`Unsubscribe: ${content.unsubscribeUrl}`)
  parts.push(footer.join("\n"))
  return { html, text: parts.join("\n\n") }
}

export function readFullPostButton(slug: string) {
  return { label: "Read the full post", url: `${siteUrl}/updates/${slug}` }
}
