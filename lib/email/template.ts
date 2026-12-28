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
const D = {
  bg: "#1c1915",
  card: "#2a2620",
  text: "#e6dfd3",
  heading: "#f6f1e8",
  muted: "#bdb4a6",
  link: "#7cc9c1",
  border: "#3d372f",
}
const FONT = "'Inter', Arial, Helvetica, sans-serif"

export type EmailKind = "campaign" | "confirmation" | "direct"

export type EmailContent = {
  subject: string
  previewText?: string
  bodyMarkdown: string
  button?: { label: string; url: string } | null
  unsubscribeUrl?: string | null
  kind?: EmailKind
  /** Shown under the button in muted text. */
  note?: string
  /** Overrides the image origin for in-app previews. */
  assetBase?: string
}

const REASONS: Record<EmailKind, string> = {
  campaign: "You're receiving this because you subscribed to Go Local updates on arwindpianist.com.",
  confirmation: "You're receiving this because this address was used to sign up for updates on arwindpianist.com.",
  direct: `You're receiving this as a direct message from ${siteName}.`,
}

export function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
}

const TAG_STYLES: Record<string, [string, string]> = {
  p: ["e-text", `margin:0 0 16px;font-family:${FONT};font-size:16px;line-height:26px;color:${C.text};`],
  h1: ["e-heading", `margin:24px 0 12px;font-family:${FONT};font-size:24px;line-height:30px;font-weight:600;color:${C.heading};`],
  h2: ["e-heading", `margin:24px 0 12px;font-family:${FONT};font-size:21px;line-height:28px;font-weight:600;color:${C.heading};`],
  h3: ["e-heading", `margin:20px 0 10px;font-family:${FONT};font-size:18px;line-height:25px;font-weight:600;color:${C.heading};`],
  h4: ["e-heading", `margin:18px 0 8px;font-family:${FONT};font-size:16px;line-height:24px;font-weight:600;color:${C.heading};`],
  ul: ["e-text", `margin:0 0 16px;padding:0 0 0 22px;font-family:${FONT};font-size:16px;line-height:26px;color:${C.text};`],
  ol: ["e-text", `margin:0 0 16px;padding:0 0 0 22px;font-family:${FONT};font-size:16px;line-height:26px;color:${C.text};`],
  li: ["e-text", "margin:0 0 6px;"],
  a: ["e-link", `color:${C.teal};text-decoration:underline;`],
  strong: ["e-heading", `font-weight:600;color:${C.heading};`],
  blockquote: ["e-quote", `margin:0 0 16px;padding:12px 16px;border-left:4px solid ${C.teal};background-color:${C.bg};`],
  code: ["e-quote", `font-family:Consolas,Menlo,monospace;font-size:14px;background-color:${C.bg};`],
  pre: ["e-quote", `margin:0 0 16px;padding:12px;background-color:${C.bg};white-space:pre-wrap;`],
  hr: ["e-rule", `border:0;border-top:1px solid ${C.border};margin:24px 0;`],
  table: ["e-text", `border-collapse:collapse;margin:0 0 16px;font-family:${FONT};font-size:14px;color:${C.text};`],
  th: ["e-rule", `border:1px solid ${C.border};padding:6px 10px;text-align:left;`],
  td: ["e-rule", `border:1px solid ${C.border};padding:6px 10px;`],
}

function renderBody(markdown: string): string {
  const raw = marked.parse(markdown, { gfm: true, breaks: true, async: false }) as string
  return sanitizeHtml(raw).replace(/<([a-z0-9]+)([^>]*?)(\s*\/)?>/g, (full, tag: string, attrs: string, selfClose?: string) => {
    const entry = TAG_STYLES[tag]
    if (!entry) return full
    const [className, style] = entry
    const nextAttrs = tag === "a" ? attrs.replace(/href="(\/(?!\/)[^"]*)"/, `href="${siteUrl}$1"`) : attrs
    return `<${tag}${nextAttrs} class="${className}" style="${style}"${selfClose ? " /" : ""}>`
  })
}

/** Use a leading Markdown heading as the card title, or the subject for campaigns. */
function splitTitle(content: EmailContent, kind: EmailKind): { title: string | null; body: string } {
  const body = content.bodyMarkdown.replace(/\r\n?/g, "\n").trim()
  const lead = body.match(/^#{1,2}[ \t]+(.+?)[ \t]*#*[ \t]*(?:\n|$)/)
  if (lead) return { title: lead[1].replace(/[*_`]/g, "").trim(), body: body.slice(lead[0].length).trim() }
  if (kind === "campaign") return { title: content.subject.replace(/^\[Test\]\s*/, ""), body }
  return { title: null, body }
}

function renderButton(label: string, url: string): string {
  const href = escapeHtml(url)
  const text = escapeHtml(label)
  const width = Math.min(520, Math.max(180, Math.round(label.length * 9.5 + 64)))
  return `<table role="presentation" class="e-btn-wrap" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0 4px;"><tr><td align="center" bgcolor="${C.teal}" class="e-btn" style="border-radius:24px;background-color:${C.teal};">
<!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${href}" style="height:46px;v-text-anchor:middle;width:${width}px;" arcsize="50%" stroke="f" fillcolor="${C.teal}"><w:anchorlock/><center style="color:#ffffff;font-family:Arial,sans-serif;font-size:16px;font-weight:bold;">${text}</center></v:roundrect><![endif]-->
<!--[if !mso]><!--><a href="${href}" target="_blank" class="e-btn-link" style="display:inline-block;padding:13px 30px;font-family:${FONT};font-size:16px;line-height:20px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:24px;">${text}</a><!--<![endif]-->
</td></tr></table>`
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

const STYLES = `
:root { color-scheme: light dark; supported-color-schemes: light dark; }
body { margin: 0; padding: 0; width: 100% !important; -webkit-text-size-adjust: 100%; }
table { border-collapse: separate; }
img { border: 0; outline: none; text-decoration: none; }
@media only screen and (max-width: 620px) {
  .e-outer { padding: 0 !important; }
  .e-shell { border-radius: 0 !important; border-left: 0 !important; border-right: 0 !important; }
  .e-header { padding: 0 20px !important; background-size: 400px 80px !important; background-position: right -60px bottom !important; }
  .e-brand-cell { width: 150px !important; }
  .e-card { padding: 28px 20px !important; }
  .e-footer { padding: 20px 20px 28px !important; }
  .e-title { font-size: 24px !important; line-height: 30px !important; }
  .e-btn-wrap { width: 100% !important; }
  .e-btn-link { display: block !important; text-align: center !important; }
  .e-brand { font-size: 13px !important; }
}
@media (prefers-color-scheme: dark) {
  body, .e-bg, .e-outer, .e-footer { background-color: ${D.bg} !important; }
  .e-shell, .e-header, .e-card, .e-strip { background-color: ${D.card} !important; border-color: ${D.border} !important; }
  .e-text, .e-text li { color: ${D.text} !important; }
  .e-heading, .e-title, .e-brand { color: ${D.heading} !important; }
  .e-muted, .e-muted a, .e-footer, .e-footer a { color: ${D.muted} !important; }
  .e-link { color: ${D.link} !important; }
  .e-quote { background-color: ${D.bg} !important; }
  .e-rule { border-color: ${D.border} !important; }
  .e-btn { background-color: ${C.teal} !important; }
  .e-btn-link { color: #ffffff !important; }
}`

/** The shared layout for every email the site sends. */
export function renderEmail(content: EmailContent): { html: string; text: string } {
  const kind = content.kind ?? (content.unsubscribeUrl ? "campaign" : "direct")
  const assets = `${content.assetBase ?? siteUrl}/email`
  const header = `${assets}/dither-header.png`
  const footerStrip = `${assets}/dither-footer.png`
  const logo = `${assets}/logo.png`
  const preview = content.previewText?.trim() ?? ""
  const { title, body } = splitTitle(content, kind)
  const reason = REASONS[kind]

  const titleHtml = title
    ? `<h1 class="e-title" style="margin:0 0 16px;font-family:${FONT};font-size:28px;line-height:34px;font-weight:600;letter-spacing:-0.5px;color:${C.heading};">${escapeHtml(title)}</h1>`
    : ""
  const button = content.button ? renderButton(content.button.label, content.button.url) : ""
  const note = content.note
    ? `<p class="e-muted" style="margin:24px 0 0;font-family:${FONT};font-size:14px;line-height:22px;color:${C.muted};">${escapeHtml(content.note)}</p>`
    : ""
  const unsubscribe = content.unsubscribeUrl
    ? `<br /><a href="${escapeHtml(content.unsubscribeUrl)}" style="color:${C.muted};text-decoration:underline;">Unsubscribe from these emails</a>`
    : ""

  const brand = `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td valign="middle" style="padding-right:12px;"><img src="${logo}" width="32" height="32" alt="" role="presentation" style="display:block;width:32px;height:32px;" /></td>
<td valign="middle" class="e-brand e-brand-cell" style="width:190px;font-family:${FONT};font-size:14px;line-height:19px;font-weight:600;color:${C.heading};">${escapeHtml(siteName)}</td>
</tr></table>`

  const html = `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="x-apple-disable-message-reformatting" />
<meta name="color-scheme" content="light dark" />
<meta name="supported-color-schemes" content="light dark" />
<title>${escapeHtml(content.subject)}</title>
<!--[if !mso]><!--><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&amp;display=swap" rel="stylesheet" /><!--<![endif]-->
<!--[if mso]><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml><style>body,table,td,p,a,h1,h2,h3,h4,li{font-family:Arial,Helvetica,sans-serif !important;}</style><![endif]-->
<style>${STYLES}</style>
</head>
<body class="e-bg" style="margin:0;padding:0;background-color:${C.bg};">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:${C.bg};">${escapeHtml(preview)}</div>
<table role="presentation" class="e-bg" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.bg}" style="background-color:${C.bg};">
<tr><td align="center" class="e-outer" style="padding:28px 12px;background-color:${C.bg};">
<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
<tr><td>
<table role="presentation" class="e-shell" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.card}" style="background-color:${C.card};border:1px solid ${C.border};border-radius:20px;overflow:hidden;">
<tr><td class="e-header" height="120" valign="middle" bgcolor="${C.card}" background="${header}" style="height:120px;padding:0 32px;background-color:${C.card};background-image:url('${header}');background-repeat:no-repeat;background-position:right bottom;background-size:600px 120px;border-bottom:1px solid ${C.border};">
<!--[if gte mso 9]><v:rect xmlns:v="urn:schemas-microsoft-com:vml" fill="true" stroke="false" style="width:598px;height:120px;"><v:fill type="frame" src="${header}" color="${C.card}" /><v:textbox inset="32px,0,0,0" style="mso-fit-shape-to-text:false;v-text-anchor:middle;"><![endif]-->
<div>${brand}</div>
<!--[if gte mso 9]></v:textbox></v:rect><![endif]-->
</td></tr>
<tr><td class="e-card" bgcolor="${C.card}" style="background-color:${C.card};padding:36px 36px 36px;">
${titleHtml}
${renderBody(body)}
${button}
${note}
</td></tr>
<tr><td class="e-strip" bgcolor="${C.card}" style="background-color:${C.card};font-size:0;line-height:0;"><img src="${footerStrip}" width="598" height="24" alt="" role="presentation" style="display:block;width:100%;height:auto;" /></td></tr>
</table>
</td></tr>
<tr><td class="e-footer" style="padding:20px 12px 0;background-color:${C.bg};font-family:${FONT};font-size:13px;line-height:21px;color:${C.muted};">
<strong style="font-weight:600;">${escapeHtml(siteName)}</strong><br />
<a href="mailto:${companyEmail}" style="color:${C.muted};text-decoration:underline;">${companyEmail}</a><br />
${escapeHtml(reason)}${unsubscribe}
</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr>
</table>
</body>
</html>`

  const parts: string[] = []
  if (title) parts.push(title)
  parts.push(markdownToText(body))
  if (content.button) parts.push(`${content.button.label}: ${content.button.url}`)
  if (content.note) parts.push(content.note)
  const footer = ["--", siteName, companyEmail, reason]
  if (content.unsubscribeUrl) footer.push(`Unsubscribe: ${content.unsubscribeUrl}`)
  parts.push(footer.join("\n"))
  return { html, text: parts.join("\n\n") }
}

export function readFullPostButton(slug: string) {
  return { label: "Read the full post", url: `${siteUrl}/updates/${slug}` }
}
