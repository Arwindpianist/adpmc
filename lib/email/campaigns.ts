import { and, asc, count, desc, eq, gte, inArray, lt, lte, notExists, or, isNull, sql } from "drizzle-orm"

import { db } from "@/lib/db"
import { emailCampaigns, emailSends, subscribers, updates, type EmailCampaignRow } from "@/lib/db/schema"
import { isDryRun, sendEmail } from "@/lib/email/sender"
import { audienceTag, type CampaignView } from "@/lib/email/shared"
import { buildMessage } from "@/lib/email/subscribers"
import { readFullPostButton } from "@/lib/email/template"
import { toIsoDate } from "@/lib/format"

export const BATCH_SIZE = 10
export const BATCH_PAUSE_MS = 2000
export const DAILY_SEND_LIMIT = 200

const LEASE_MS = 90_000
const STALE_CLAIM_MS = LEASE_MS

export function toCampaignView(row: EmailCampaignRow, now = new Date()): CampaignView {
  const interrupted = row.status === "sending" && (!row.leaseUntil || row.leaseUntil <= now)
  return {
    id: row.id,
    subject: row.subject,
    previewText: row.previewText,
    bodyMarkdown: row.bodyMarkdown,
    linkedUpdateId: row.linkedUpdateId,
    audience: row.audience,
    status: interrupted ? "paused" : row.status,
    pauseReason: interrupted ? "interrupted" : row.pauseReason,
    recipientCount: row.recipientCount,
    sentCount: row.sentCount,
    failedCount: row.failedCount,
    dryRunCount: row.dryRunCount,
    createdAt: row.createdAt.toISOString(),
    sentAt: row.sentAt?.toISOString() ?? null,
  }
}

function audienceWhere(audience: string, confirmedBefore?: Date | null) {
  const tag = audienceTag(audience)
  return and(
    eq(subscribers.status, "confirmed"),
    tag ? sql`${tag} = any(${subscribers.tags})` : undefined,
    confirmedBefore ? lte(subscribers.confirmedAt, confirmedBefore) : undefined
  )
}

export async function countAudience(audience: string): Promise<number> {
  const [row] = await db.select({ value: count() }).from(subscribers).where(audienceWhere(audience))
  return row?.value ?? 0
}

export async function audienceCounts(): Promise<{ all: number; tags: { tag: string; count: number }[] }> {
  const rows = await db.select({ tags: subscribers.tags }).from(subscribers).where(eq(subscribers.status, "confirmed"))
  const tags = new Map<string, number>()
  for (const row of rows) for (const tag of row.tags) tags.set(tag, (tags.get(tag) ?? 0) + 1)
  return {
    all: rows.length,
    tags: [...tags].map(([tag, value]) => ({ tag, count: value })).sort((a, b) => a.tag.localeCompare(b.tag)),
  }
}

export async function listCampaigns(): Promise<EmailCampaignRow[]> {
  return db.select().from(emailCampaigns).orderBy(desc(emailCampaigns.createdAt))
}

export async function getCampaign(id: string): Promise<EmailCampaignRow | null> {
  const [row] = await db.select().from(emailCampaigns).where(eq(emailCampaigns.id, id)).limit(1)
  return row ?? null
}

export async function listCampaignSends(id: string) {
  return db.select().from(emailSends).where(eq(emailSends.campaignId, id)).orderBy(desc(emailSends.sentAt))
}

export async function campaignButton(linkedUpdateId: string | null) {
  if (!linkedUpdateId) return null
  const [post] = await db
    .select({ slug: updates.slug })
    .from(updates)
    .where(and(eq(updates.id, linkedUpdateId), eq(updates.status, "active")))
    .limit(1)
  return post ? readFullPostButton(post.slug) : null
}

export async function sendsToday(): Promise<number> {
  const startOfDay = new Date(`${toIsoDate(new Date())}T00:00:00+08:00`)
  const statuses = isDryRun() ? (["dry_run", "sending"] as const) : (["sent", "sending"] as const)
  const [row] = await db
    .select({ value: count() })
    .from(emailSends)
    .where(and(gte(emailSends.sentAt, startOfDay), inArray(emailSends.status, [...statuses])))
  return row?.value ?? 0
}

async function refreshCounts(id: string) {
  const rows = await db
    .select({ status: emailSends.status, value: count() })
    .from(emailSends)
    .where(eq(emailSends.campaignId, id))
    .groupBy(emailSends.status)
  const of = (status: string) => rows.find((row) => row.status === status)?.value ?? 0
  const counts = { sentCount: of("sent"), failedCount: of("failed"), dryRunCount: of("dry_run") }
  await db.update(emailCampaigns).set(counts).where(eq(emailCampaigns.id, id))
  return { ...counts, inFlight: of("sending") }
}

function remainingWhere(campaign: EmailCampaignRow) {
  return and(
    audienceWhere(campaign.audience, campaign.startedAt),
    notExists(
      db
        .select({ one: sql`1` })
        .from(emailSends)
        .where(and(eq(emailSends.campaignId, campaign.id), eq(emailSends.subscriberId, subscribers.id)))
    )
  )
}

export async function startCampaign(id: string): Promise<EmailCampaignRow | null> {
  const campaign = await getCampaign(id)
  if (!campaign || campaign.status !== "draft") return null
  const now = new Date()
  const [row] = await db
    .select({ value: count() })
    .from(subscribers)
    .where(audienceWhere(campaign.audience, now))
  if (!row?.value) return null
  const [started] = await db
    .update(emailCampaigns)
    .set({ status: "sending", startedAt: now, recipientCount: row.value, pauseReason: null, leaseUntil: null })
    .where(and(eq(emailCampaigns.id, id), eq(emailCampaigns.status, "draft")))
    .returning()
  return started ?? null
}

export async function retryFailed(id: string): Promise<EmailCampaignRow | null> {
  const campaign = await getCampaign(id)
  if (!campaign || !campaign.startedAt || campaign.status === "draft") return null
  if (campaign.status === "sending" && campaign.leaseUntil && campaign.leaseUntil > new Date()) return null
  const eligible = db.select({ id: subscribers.id }).from(subscribers).where(audienceWhere(campaign.audience, campaign.startedAt))
  const removed = await db
    .delete(emailSends)
    .where(and(eq(emailSends.campaignId, id), eq(emailSends.status, "failed"), inArray(emailSends.subscriberId, eligible)))
    .returning({ id: emailSends.id })
  if (removed.length === 0) return null
  await refreshCounts(id)
  const [row] = await db
    .update(emailCampaigns)
    .set({ status: "sending", pauseReason: null, leaseUntil: null, sentAt: null })
    .where(eq(emailCampaigns.id, id))
    .returning()
  return row ?? null
}

export async function pauseCampaign(id: string): Promise<void> {
  await db
    .update(emailCampaigns)
    .set({ status: "paused", pauseReason: "interrupted", leaseUntil: null })
    .where(and(eq(emailCampaigns.id, id), eq(emailCampaigns.status, "sending")))
}

export type BatchResult = { campaign: CampaignView; done: boolean; busy?: boolean }

/** Send one throttled batch. Safe to call repeatedly until done. */
export async function processCampaignBatch(id: string, origin: string): Promise<BatchResult | null> {
  const now = new Date()
  const lease = new Date(now.getTime() + LEASE_MS)
  const [campaign] = await db
    .update(emailCampaigns)
    .set({ status: "sending", pauseReason: null, leaseUntil: lease })
    .where(
      and(
        eq(emailCampaigns.id, id),
        or(
          eq(emailCampaigns.status, "paused"),
          and(eq(emailCampaigns.status, "sending"), or(isNull(emailCampaigns.leaseUntil), lte(emailCampaigns.leaseUntil, now)))
        )
      )
    )
    .returning()

  if (!campaign) {
    const current = await getCampaign(id)
    if (!current) return null
    const view = toCampaignView(current)
    return { campaign: view, done: current.status !== "sending", busy: current.status === "sending" }
  }

  await db
    .update(emailSends)
    .set({ status: "failed", error: "Interrupted while sending" })
    .where(
      and(
        eq(emailSends.campaignId, id),
        eq(emailSends.status, "sending"),
        lt(emailSends.sentAt, new Date(now.getTime() - STALE_CLAIM_MS))
      )
    )

  const capacity = Math.max(0, DAILY_SEND_LIMIT - (await sendsToday()))
  const recipients = await db
    .select()
    .from(subscribers)
    .where(remainingWhere(campaign))
    .orderBy(asc(subscribers.createdAt), asc(subscribers.id))
    .limit(BATCH_SIZE + 1)

  if (recipients.length > 0 && capacity === 0) {
    const [paused] = await db
      .update(emailCampaigns)
      .set({ status: "paused", pauseReason: "daily_limit", leaseUntil: null })
      .where(eq(emailCampaigns.id, id))
      .returning()
    return { campaign: toCampaignView(paused), done: true }
  }

  const batch = recipients.slice(0, Math.min(BATCH_SIZE, capacity))
  const button = await campaignButton(campaign.linkedUpdateId)
  const content = {
    kind: "campaign" as const,
    subject: campaign.subject,
    previewText: campaign.previewText,
    bodyMarkdown: campaign.bodyMarkdown,
    button,
  }

  // Leaves headroom inside the 60s function limit for the email in flight.
  const deadline = now.getTime() + 25_000
  for (const recipient of batch) {
    if (Date.now() > deadline) break
    const [claim] = await db
      .insert(emailSends)
      .values({
        campaignId: id,
        subscriberId: recipient.id,
        toEmail: recipient.email,
        subject: campaign.subject,
        status: "sending",
      })
      .onConflictDoNothing()
      .returning({ id: emailSends.id })
    if (!claim) continue

    const [still] = await db
      .select({ id: subscribers.id })
      .from(subscribers)
      .where(and(eq(subscribers.id, recipient.id), eq(subscribers.status, "confirmed")))
      .limit(1)
    if (!still) {
      await db.delete(emailSends).where(eq(emailSends.id, claim.id))
      continue
    }

    const result = await sendEmail(buildMessage(content, recipient, origin))
    await db
      .update(emailSends)
      .set({ status: result.status, error: result.error, sentAt: new Date() })
      .where(eq(emailSends.id, claim.id))
  }

  const counts = await refreshCounts(id)
  const [next] = await db.select({ id: subscribers.id }).from(subscribers).where(remainingWhere(campaign)).limit(1)

  if (!next && counts.inFlight === 0) {
    const delivered = counts.sentCount + counts.dryRunCount
    const [finished] = await db
      .update(emailCampaigns)
      .set({
        status: delivered === 0 && counts.failedCount > 0 ? "failed" : "sent",
        sentAt: new Date(),
        leaseUntil: null,
        pauseReason: null,
      })
      .where(eq(emailCampaigns.id, id))
      .returning()
    return { campaign: toCampaignView(finished), done: true }
  }

  if (next && (await sendsToday()) >= DAILY_SEND_LIMIT) {
    const [paused] = await db
      .update(emailCampaigns)
      .set({ status: "paused", pauseReason: "daily_limit", leaseUntil: null })
      .where(eq(emailCampaigns.id, id))
      .returning()
    return { campaign: toCampaignView(paused), done: true }
  }

  // Release the lease so the next batch can claim it. If the tab closed meanwhile, stay paused.
  const [released] = await db
    .update(emailCampaigns)
    .set({ leaseUntil: null })
    .where(and(eq(emailCampaigns.id, id), eq(emailCampaigns.status, "sending")))
    .returning()
  if (!released) {
    const current = (await getCampaign(id)) ?? campaign
    return { campaign: toCampaignView(current), done: true }
  }
  return { campaign: { ...toCampaignView(released), status: "sending", pauseReason: null }, done: false, busy: !next }
}
