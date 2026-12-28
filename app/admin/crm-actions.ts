"use server"

import { and, eq } from "drizzle-orm"
import { z } from "zod"

import { getAdminSession } from "@/lib/admin-auth"
import { db } from "@/lib/db"
import { emailCampaigns, subscribers, updates } from "@/lib/db/schema"
import {
  audienceCounts,
  campaignButton,
  countAudience,
  DAILY_SEND_LIMIT,
  emailedUpdates,
  getCampaign,
  pauseCampaign,
  processCampaignBatch,
  retryFailed,
  sendsToday,
  startCampaign,
  toCampaignView,
  type BatchResult,
} from "@/lib/email/campaigns"
import { isDryRun, type SendResult } from "@/lib/email/sender"
import {
  audienceTag,
  parseTags,
  type AudienceCounts,
  type CampaignInput,
  type CampaignView,
  type CrmResult,
  type EmailedUpdate,
} from "@/lib/email/shared"
import {
  buildMessage,
  emailOrigin,
  getSubscriber,
  newToken,
  normalizeEmail,
  requestSubscription,
  sendAndLog,
  sendConfirmation,
  unsubscribeSubscriber,
} from "@/lib/email/subscribers"

async function requireAdmin() {
  const session = await getAdminSession()
  if (!session) throw new Error("Unauthorized")
  return session
}

const idSchema = z.uuid()
const emailSchema = z.string().trim().max(254).pipe(z.email())
const subjectSchema = z.string().trim().min(1, "Add a subject.").max(160, "Keep the subject under 160 characters.")
const bodySchema = z.string().trim().min(1, "Write the email body.").max(50_000, "The email body is too long.")

function sendMessage(result: SendResult, success: string): CrmResult {
  if (result.status === "failed") return { ok: false, message: `Email failed: ${result.error}` }
  if (result.status === "dry_run") return { ok: true, message: "Dry run: email logged, nothing was sent." }
  return { ok: true, message: success }
}

async function overDailyLimit() {
  return (await sendsToday()) >= DAILY_SEND_LIMIT
}

const LIMIT_MESSAGE = "Daily send limit reached. Try again tomorrow."

export async function addSubscriberAction(input: {
  email: string
  name: string
  tags: string
  notes: string
  consent: boolean
}): Promise<CrmResult> {
  await requireAdmin()
  const parsed = z
    .object({ email: emailSchema, name: z.string().trim().max(80), tags: z.string().max(1000), notes: z.string().trim().max(5000), consent: z.boolean() })
    .safeParse(input)
  if (!parsed.success) return { ok: false, message: "Enter a valid email address." }
  const email = normalizeEmail(parsed.data.email)
  const name = parsed.data.name || null
  const tags = parseTags(parsed.data.tags)
  const notes = parsed.data.notes || null

  const [existing] = await db.select({ id: subscribers.id }).from(subscribers).where(eq(subscribers.email, email)).limit(1)
  if (existing) return { ok: false, message: "That email is already in the list." }

  if (parsed.data.consent) {
    const now = new Date()
    const [row] = await db
      .insert(subscribers)
      .values({ email, name, tags, notes, source: "admin_manual", status: "confirmed", consentAt: now, confirmedAt: now, unsubscribeToken: newToken() })
      .onConflictDoNothing()
      .returning({ id: subscribers.id })
    return row ? { ok: true, message: "Subscriber added." } : { ok: false, message: "That email is already in the list." }
  }

  const request = await requestSubscription({ email, name, source: "admin_manual" })
  if (!request) return { ok: false, message: "That email is already in the list." }
  await db.update(subscribers).set({ tags, notes }).where(eq(subscribers.id, request.subscriber.id))
  const result = await sendConfirmation(request.subscriber, request.token, await emailOrigin())
  return sendMessage(result, "Subscriber added and confirmation email sent.")
}

export async function editSubscriberAction(id: string, input: { name: string; tags: string; notes: string }): Promise<CrmResult> {
  await requireAdmin()
  const parsed = z
    .object({ name: z.string().trim().max(80), tags: z.string().max(1000), notes: z.string().trim().max(5000) })
    .safeParse(input)
  if (!idSchema.safeParse(id).success || !parsed.success) return { ok: false, message: "Check the subscriber details." }
  await db
    .update(subscribers)
    .set({ name: parsed.data.name || null, tags: parseTags(parsed.data.tags), notes: parsed.data.notes || null, updatedAt: new Date() })
    .where(eq(subscribers.id, id))
  return { ok: true, message: "Subscriber saved." }
}

export async function unsubscribeSubscriberAction(id: string): Promise<CrmResult> {
  await requireAdmin()
  if (!idSchema.safeParse(id).success) return { ok: false, message: "Subscriber not found." }
  await unsubscribeSubscriber(id)
  return { ok: true, message: "Subscriber unsubscribed." }
}

export async function deleteSubscriberAction(id: string): Promise<CrmResult> {
  await requireAdmin()
  if (!idSchema.safeParse(id).success) return { ok: false, message: "Subscriber not found." }
  await db.delete(subscribers).where(eq(subscribers.id, id))
  return { ok: true, message: "Subscriber deleted." }
}

export async function sendOneOffAction(id: string, input: { subject: string; body: string; marketing: boolean }): Promise<CrmResult> {
  await requireAdmin()
  const parsed = z.object({ subject: subjectSchema, body: bodySchema, marketing: z.boolean() }).safeParse(input)
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the email." }
  const subscriber = idSchema.safeParse(id).success ? await getSubscriber(id) : null
  if (!subscriber) return { ok: false, message: "Subscriber not found." }
  if (subscriber.status === "unsubscribed") return { ok: false, message: "This person has unsubscribed." }
  if (parsed.data.marketing && subscriber.status !== "confirmed") {
    return { ok: false, message: "Marketing emails can only go to confirmed subscribers." }
  }
  if (await overDailyLimit()) return { ok: false, message: LIMIT_MESSAGE }
  const message = buildMessage(
    { subject: parsed.data.subject, bodyMarkdown: parsed.data.body },
    { email: subscriber.email, unsubscribeToken: parsed.data.marketing ? subscriber.unsubscribeToken : null },
    await emailOrigin()
  )
  return sendMessage(await sendAndLog(subscriber.id, message), "Email sent.")
}

const campaignSchema = z.object({
  id: idSchema.nullish(),
  name: z
    .string()
    .trim()
    .max(200, "Keep the campaign name under 200 characters.")
    .nullish()
    .transform((value) => value || null),
  subject: subjectSchema,
  previewText: z.string().trim().max(200, "Keep the preview text under 200 characters."),
  bodyMarkdown: bodySchema,
  linkedUpdateId: idSchema.nullable(),
  audience: z.string().refine((value) => value === "all_confirmed" || /^tag:[a-z0-9_-]{1,32}$/.test(value), "Choose an audience."),
})

async function saveDraft(input: CampaignInput): Promise<{ id: string } | { error: string }> {
  const parsed = campaignSchema.safeParse(input)
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the campaign." }
  const { id, ...values } = parsed.data
  if (values.linkedUpdateId && !(await campaignButton(values.linkedUpdateId))) values.linkedUpdateId = null
  const recipientCount = await countAudience(values.audience)
  if (id) {
    const [row] = await db
      .update(emailCampaigns)
      .set({ ...values, recipientCount })
      .where(and(eq(emailCampaigns.id, id), eq(emailCampaigns.status, "draft")))
      .returning({ id: emailCampaigns.id })
    return row ? { id: row.id } : { error: "This campaign has already been sent." }
  }
  const [row] = await db.insert(emailCampaigns).values({ ...values, recipientCount }).returning({ id: emailCampaigns.id })
  return { id: row.id }
}

export async function saveCampaignDraftAction(input: CampaignInput): Promise<CrmResult & { id?: string }> {
  await requireAdmin()
  const saved = await saveDraft(input)
  if ("error" in saved) return { ok: false, message: saved.error }
  return { ok: true, message: "Draft saved.", id: saved.id }
}

export async function sendTestCampaignAction(input: CampaignInput): Promise<CrmResult> {
  await requireAdmin()
  const parsed = campaignSchema.safeParse(input)
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the campaign." }
  const to = process.env.ADMIN_EMAIL?.trim()
  if (!to) return { ok: false, message: "ADMIN_EMAIL is not set." }
  if (await overDailyLimit()) return { ok: false, message: LIMIT_MESSAGE }
  const origin = await emailOrigin()
  const message = buildMessage(
    {
      kind: "campaign",
      subject: `[Test] ${parsed.data.subject}`,
      previewText: parsed.data.previewText,
      bodyMarkdown: parsed.data.bodyMarkdown,
      button: await campaignButton(parsed.data.linkedUpdateId),
    },
    { email: to, unsubscribeToken: "test" },
    origin
  )
  return sendMessage(await sendAndLog(null, message), `Test email sent to ${to}.`)
}

export async function startCampaignAction(
  input: CampaignInput,
  expectedCount: number
): Promise<CrmResult & { id?: string; campaign?: CampaignView }> {
  await requireAdmin()
  const saved = await saveDraft(input)
  if ("error" in saved) return { ok: false, message: saved.error }
  const campaign = await getCampaign(saved.id)
  if (!campaign) return { ok: false, message: "Campaign not found." }
  const current = await countAudience(campaign.audience)
  if (current === 0) {
    return { ok: false, id: saved.id, message: audienceTag(campaign.audience) ? "No confirmed subscribers have this tag." : "There are no confirmed subscribers yet." }
  }
  if (current !== expectedCount) {
    return { ok: false, id: saved.id, message: `The audience changed to ${current}. Review the count and send again.` }
  }
  const started = await startCampaign(saved.id)
  if (!started) return { ok: false, id: saved.id, message: "This campaign could not be started." }
  return { ok: true, id: started.id, message: "Sending started.", campaign: toCampaignView(started) }
}

export async function processCampaignBatchAction(id: string, lease?: string | null): Promise<BatchResult | null> {
  await requireAdmin()
  if (!idSchema.safeParse(id).success) return null
  return processCampaignBatch(id, await emailOrigin(), typeof lease === "string" ? lease : null)
}

export async function getCampaignViewAction(id: string): Promise<CampaignView | null> {
  await requireAdmin()
  if (!idSchema.safeParse(id).success) return null
  const row = await getCampaign(id)
  return row ? toCampaignView(row) : null
}

export async function getAudienceCountsAction(): Promise<AudienceCounts> {
  await requireAdmin()
  return audienceCounts()
}

export type UpdateEmailContext = {
  post: { id: string; slug: string; title: string; summary: string }
  audience: AudienceCounts
  dailyLimit: number
  dryRun: boolean
  earlier: EmailedUpdate | null
}

export async function getUpdateEmailContextAction(updateId: string): Promise<UpdateEmailContext | null> {
  await requireAdmin()
  if (!idSchema.safeParse(updateId).success) return null
  const [[post], audience, emailed] = await Promise.all([
    db
      .select({ id: updates.id, slug: updates.slug, title: updates.title, summary: updates.summary })
      .from(updates)
      .where(and(eq(updates.id, updateId), eq(updates.status, "active")))
      .limit(1),
    audienceCounts(),
    emailedUpdates(updateId),
  ])
  if (!post) return null
  return { post, audience, dailyLimit: DAILY_SEND_LIMIT, dryRun: isDryRun(), earlier: emailed[updateId] ?? null }
}

export async function retryCampaignAction(id: string): Promise<CrmResult & { campaign?: CampaignView }> {
  await requireAdmin()
  if (!idSchema.safeParse(id).success) return { ok: false, message: "Campaign not found." }
  const campaign = await retryFailed(id)
  if (!campaign) return { ok: false, message: "There are no failed emails to retry." }
  return { ok: true, message: "Retrying failed emails.", campaign: toCampaignView(campaign) }
}

export async function pauseCampaignAction(id: string): Promise<void> {
  await requireAdmin()
  if (idSchema.safeParse(id).success) await pauseCampaign(id)
}

export async function deleteCampaignDraftAction(id: string): Promise<CrmResult> {
  await requireAdmin()
  if (!idSchema.safeParse(id).success) return { ok: false, message: "Campaign not found." }
  await db.delete(emailCampaigns).where(and(eq(emailCampaigns.id, id), eq(emailCampaigns.status, "draft")))
  return { ok: true, message: "Draft deleted." }
}
