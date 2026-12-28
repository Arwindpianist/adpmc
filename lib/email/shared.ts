export const SUBSCRIBED_COOKIE = "adpmc_subscribed"

export type SubscriberStatus = "pending" | "confirmed" | "unsubscribed"
export type SubscriberSource = "updates_popup" | "article_inline" | "admin_manual"
export type CampaignStatus = "draft" | "sending" | "paused" | "sent" | "failed"
export type SendStatus = "sending" | "sent" | "failed" | "dry_run"

export const SOURCE_LABELS: Record<SubscriberSource, string> = {
  updates_popup: "Updates popup",
  article_inline: "Inline signup",
  admin_manual: "Added manually",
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
  tags: string[]
  notes: string
  createdAt: string
}

export type CampaignView = {
  id: string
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
  subject: string
  previewText: string
  bodyMarkdown: string
  linkedUpdateId: string | null
  audience: string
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

export function pauseMessage(reason: string | null): string {
  return reason === "daily_limit" ? "Paused: daily limit reached, resume tomorrow" : "Paused: sending was interrupted"
}
