export const SUBSCRIBED_COOKIE = "adpmc_subscribed"

export type SubscriberStatus = "pending" | "confirmed" | "unsubscribed"
export type SubscriberSource = "updates_popup" | "article_inline" | "admin_manual" | "newsletter_page"
export type CampaignStatus = "draft" | "sending" | "paused" | "sent" | "failed"
export type SendStatus = "sending" | "sent" | "failed" | "dry_run"

export const SOURCE_LABELS: Record<SubscriberSource, string> = {
  updates_popup: "Updates popup",
  article_inline: "Inline signup",
  admin_manual: "Added manually",
  newsletter_page: "Newsletter page",
}

/** Normalise a ?ref= value to lowercase [a-z0-9-], at most 32 characters. */
export function sanitizeRef(value: string | null | undefined): string | null {
  const ref = (value ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "")
    .slice(0, 32)
  return ref || null
}

export function maskEmail(email: string): string {
  const at = email.lastIndexOf("@")
  if (at < 1) return "***"
  return `${email[0]}***${email.slice(at)}`
}

/** Cut text at a word boundary and add an ellipsis, keeping the result within max characters. */
export function truncateAtWord(text: string, max = 200): string {
  const clean = text.replace(/\s+/g, " ").trim()
  if (clean.length <= max) return clean
  const head = clean.slice(0, max)
  const space = head.lastIndexOf(" ")
  const cut = space > 0 ? head.slice(0, space) : head.slice(0, max - 1)
  return `${cut.replace(/[\s,;:.\-–—]+$/, "")}…`
}

export const STATUS_LABELS: Record<SubscriberStatus, string> = {
  confirmed: "Confirmed",
  pending: "Pending",
  unsubscribed: "Unsubscribed",
}

export const SEND_STATUS_LABELS: Record<SendStatus, string> = {
  sending: "Sending",
  sent: "Sent",
  failed: "Failed",
  dry_run: "Dry run",
}

export type SubscriberView = {
  id: string
  email: string
  name: string
  status: SubscriberStatus
  source: SubscriberSource
  ref: string | null
  tags: string[]
  notes: string
  createdAt: string
}

export type CampaignView = {
  id: string
  name: string | null
  subject: string
  previewText: string
  bodyMarkdown: string
  linkedUpdateId: string | null
  audience: string
  status: CampaignStatus
  pauseReason: string | null
  recipientCount: number
  sentCount: number
  failedCount: number
  dryRunCount: number
  createdAt: string
  sentAt: string | null
}

export type CampaignInput = {
  id?: string | null
  name?: string | null
  subject: string
  previewText: string
  bodyMarkdown: string
  linkedUpdateId: string | null
  audience: string
}

export type AudienceCounts = { all: number; tags: { tag: string; count: number }[] }

export type EmailedUpdate = { campaignId: string; name: string; date: string; people: number }

export function campaignName(campaign: Pick<CampaignView, "name" | "subject">): string {
  return campaign.name || campaign.subject
}

export type CrmResult = { ok: boolean; message: string }
export type SubscribeState = { ok: boolean; message: string; field?: "email" | "consent" }

export function parseTags(value: string): string[] {
  const tags = value
    .split(",")
    .map((tag) => tag.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9_-]/g, "").slice(0, 32))
    .filter(Boolean)
  return [...new Set(tags)].slice(0, 20)
}

export function audienceTag(audience: string): string | null {
  return audience.startsWith("tag:") ? audience.slice(4) : null
}

export function audienceLabel(audience: string): string {
  const tag = audienceTag(audience)
  return tag ? `Tag: ${tag}` : "All confirmed"
}

export function campaignStatusLabel(campaign: Pick<CampaignView, "status" | "sentCount" | "dryRunCount">): string {
  switch (campaign.status) {
    case "draft":
      return "Draft"
    case "sending":
      return "Sending"
    case "paused":
      return "Paused"
    case "failed":
      return "Failed"
    default:
      return campaign.sentCount === 0 && campaign.dryRunCount > 0 ? "Dry run" : "Sent"
  }
}

export function campaignTone(campaign: CampaignView) {
  if (campaign.status === "failed") return "red" as const
  if (campaign.status === "sent" && campaign.sentCount > 0) return "green" as const
  if (campaign.status === "draft") return "muted" as const
  return "teal" as const
}

export function pauseMessage(reason: string | null): string {
  return reason === "daily_limit" ? "Paused: daily limit reached, resume tomorrow" : "Paused: sending was interrupted"
}
