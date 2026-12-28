import { createHash, randomBytes } from "node:crypto"
import { and, desc, eq, lt, ne, sql } from "drizzle-orm"
import { headers } from "next/headers"

import { db } from "@/lib/db"
import { emailSends, signupAttempts, subscribers, type SubscriberRow } from "@/lib/db/schema"
import { sendEmail, type SendResult } from "@/lib/email/sender"
import type { SubscriberSource, SubscriberView } from "@/lib/email/shared"
import { renderEmail, type EmailContent } from "@/lib/email/template"
import { siteName, siteUrl } from "@/lib/site-seo"

const SIGNUP_WINDOW_MS = 60 * 60 * 1000
const SIGNUP_MAX_ATTEMPTS = 5
const CONFIRM_COOLDOWN_MS = 5 * 60 * 1000
const CONFIRM_TTL_MS = 7 * 24 * 60 * 60 * 1000

export function newToken(): string {
  return randomBytes(32).toString("base64url")
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex")
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

export async function emailOrigin(): Promise<string> {
  if (process.env.VERCEL_ENV === "production") return siteUrl
  if (process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_BRANCH_URL || process.env.VERCEL_URL}`
  }
  const store = await headers()
  const host = store.get("host") ?? ""
  if (/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) return `http://${host}`
  return siteUrl
}

export function toSubscriberView(row: SubscriberRow): SubscriberView {
  return {
    id: row.id,
    email: row.email,
    name: row.name ?? "",
    status: row.status,
    source: row.source,
    ref: row.ref,
    tags: row.tags,
    notes: row.notes ?? "",
    createdAt: row.createdAt.toISOString(),
  }
}

export async function listSubscribers(): Promise<SubscriberRow[]> {
  return db.select().from(subscribers).orderBy(desc(subscribers.createdAt))
}

export async function getSubscriber(id: string): Promise<SubscriberRow | null> {
  const [row] = await db.select().from(subscribers).where(eq(subscribers.id, id)).limit(1)
  return row ?? null
}

/** Build a message for one recipient, adding unsubscribe details for marketing email. */
export function buildMessage(
  content: Omit<EmailContent, "unsubscribeUrl">,
  recipient: { email: string; unsubscribeToken?: string | null },
  origin: string
) {
  const token = recipient.unsubscribeToken
  const unsubscribeUrl = token ? `${origin}/unsubscribe?token=${encodeURIComponent(token)}` : null
  const { html, text } = renderEmail({ ...content, unsubscribeUrl })
  const messageHeaders: Record<string, string> | undefined = token
    ? {
        "List-Unsubscribe": `<${origin}/api/unsubscribe?token=${encodeURIComponent(token)}>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      }
    : undefined
  return { to: recipient.email, subject: content.subject, html, text, headers: messageHeaders }
}

export async function sendAndLog(
  subscriberId: string | null,
  message: ReturnType<typeof buildMessage>
): Promise<SendResult> {
  const result = await sendEmail(message)
  await db.insert(emailSends).values({
    subscriberId,
    toEmail: message.to,
    subject: message.subject,
    status: result.status,
    error: result.error,
  })
  return result
}

export async function allowSignupAttempt(ip: string): Promise<boolean> {
  const now = new Date()
  const expiresAt = new Date(now.getTime() + SIGNUP_WINDOW_MS)
  const expired = sql`${signupAttempts.expiresAt} <= ${now.toISOString()}::timestamptz`
  const [record] = await db
    .insert(signupAttempts)
    .values({ ip, attemptCount: 1, expiresAt })
    .onConflictDoUpdate({
      target: signupAttempts.ip,
      set: {
        attemptCount: sql`case when ${expired} then 1 else ${signupAttempts.attemptCount} + 1 end`,
        expiresAt: sql`case when ${expired} then ${expiresAt.toISOString()}::timestamptz else ${signupAttempts.expiresAt} end`,
      },
    })
    .returning({ attemptCount: signupAttempts.attemptCount })
  await db.delete(signupAttempts).where(lt(signupAttempts.expiresAt, now))
  return (record?.attemptCount ?? 1) <= SIGNUP_MAX_ATTEMPTS
}

export async function sendConfirmation(subscriber: SubscriberRow, token: string, origin: string): Promise<SendResult> {
  const greeting = subscriber.name ? `Hi ${subscriber.name.replace(/[\\`*_[\]<>#]/g, "")},` : "Hi,"
  const message = buildMessage(
    {
      subject: "Confirm your Go Local updates subscription",
      previewText: "One click to confirm your subscription.",
      kind: "confirmation",
      bodyMarkdown: `# Confirm your subscription\n\n${greeting}\n\nThanks for signing up for Go Local updates from ${siteName}. Please confirm that you want to receive these emails.`,
      note: "If you didn't sign up, you can ignore this email and you won't hear from us.",
      button: { label: "Confirm my subscription", url: `${origin}/subscribe/confirm?token=${encodeURIComponent(token)}` },
    },
    { email: subscriber.email },
    origin
  )
  return sendAndLog(subscriber.id, message)
}

/** Create or refresh a pending subscriber. Returns null when no confirmation should be sent. */
export async function requestSubscription(input: {
  email: string
  name: string | null
  source: SubscriberSource
  ref?: string | null
}): Promise<{ subscriber: SubscriberRow; token: string } | null> {
  const now = new Date()
  const token = newToken()
  const confirmTokenHash = hashToken(token)
  const cooldown = new Date(now.getTime() - CONFIRM_COOLDOWN_MS).toISOString()

  const [subscriber] = await db
    .insert(subscribers)
    .values({
      email: input.email,
      name: input.name,
      source: input.source,
      ref: input.ref ?? null,
      status: "pending",
      consentAt: now,
      confirmTokenHash,
      unsubscribeToken: newToken(),
    })
    .onConflictDoUpdate({
      target: subscribers.email,
      set: {
        status: "pending",
        consentAt: now,
        confirmTokenHash,
        confirmedAt: null,
        updatedAt: now,
        ...(input.name ? { name: sql`coalesce(${subscribers.name}, ${input.name})` } : {}),
        ...(input.ref ? { ref: sql`coalesce(${subscribers.ref}, ${input.ref})` } : {}),
      },
      setWhere: sql`${subscribers.status} = 'unsubscribed' or (${subscribers.status} = 'pending' and (${subscribers.consentAt} is null or ${subscribers.consentAt} < ${cooldown}::timestamptz))`,
    })
    .returning()

  return subscriber ? { subscriber, token } : null
}

export async function findByConfirmToken(token: string): Promise<SubscriberRow | null> {
  if (!token || token.length > 100) return null
  const [row] = await db.select().from(subscribers).where(eq(subscribers.confirmTokenHash, hashToken(token))).limit(1)
  if (!row) return null
  if (row.status === "confirmed") return row
  if (row.status !== "pending" || !row.consentAt || Date.now() - row.consentAt.getTime() > CONFIRM_TTL_MS) return null
  return row
}

export async function confirmSubscription(token: string): Promise<boolean> {
  const row = await findByConfirmToken(token)
  if (!row) return false
  if (row.status === "confirmed") return true
  const now = new Date()
  const [updated] = await db
    .update(subscribers)
    .set({
      status: "confirmed",
      confirmedAt: now,
      unsubscribedAt: null,
      updatedAt: now,
      ...(row.source === "admin_manual" ? { consentAt: now } : {}),
    })
    .where(and(eq(subscribers.id, row.id), eq(subscribers.status, "pending"), eq(subscribers.confirmTokenHash, hashToken(token))))
    .returning({ id: subscribers.id })
  return Boolean(updated)
}

export async function findByUnsubscribeToken(token: string): Promise<SubscriberRow | null> {
  if (!token || token.length > 100) return null
  const [row] = await db.select().from(subscribers).where(eq(subscribers.unsubscribeToken, token)).limit(1)
  return row ?? null
}

export async function unsubscribeSubscriber(id: string): Promise<void> {
  const now = new Date()
  await db
    .update(subscribers)
    .set({ status: "unsubscribed", unsubscribedAt: now, confirmTokenHash: null, updatedAt: now })
    .where(and(eq(subscribers.id, id), ne(subscribers.status, "unsubscribed")))
}
