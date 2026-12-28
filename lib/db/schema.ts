import { sql } from "drizzle-orm"
import { index, integer, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core"

export const updateCategoryEnum = pgEnum("update_category", ["focus", "notes", "offerings"])
export const updateStatusEnum = pgEnum("update_status", ["active", "inactive"])

export const updates = pgTable("updates", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  category: updateCategoryEnum("category").notNull(),
  summary: text("summary").notNull(),
  body: text("body").notNull(),
  keyPoints: text("key_points").array(),
  ctaLabel: text("cta_label"),
  ctaUrl: text("cta_url"),
  coverImageUrl: text("cover_image_url"),
  status: updateStatusEnum("status").notNull().default("inactive"),
  publishedAt: timestamp("published_at", { withTimezone: true, mode: "date" }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  lastMajorUpdateAt: timestamp("last_major_update_at", { withTimezone: true, mode: "date" }),
})

export const slugRedirects = pgTable("slug_redirects", {
  oldSlug: text("old_slug").primaryKey(),
  updateId: uuid("update_id")
    .notNull()
    .references(() => updates.id, { onDelete: "cascade" }),
})

export const loginAttempts = pgTable(
  "login_attempts",
  {
    ip: text("ip").primaryKey(),
    failedCount: integer("failed_count").notNull().default(0),
    firstFailedAt: timestamp("first_failed_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
    lastFailedAt: timestamp("last_failed_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
    expiresAt: timestamp("expires_at", { withTimezone: true, mode: "date" }).notNull(),
  },
  (table) => [index("login_attempts_expires_at_idx").on(table.expiresAt)]
)

export const appMeta = pgTable("app_meta", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
})

export const subscriberStatusEnum = pgEnum("subscriber_status", ["pending", "confirmed", "unsubscribed"])
export const subscriberSourceEnum = pgEnum("subscriber_source", ["updates_popup", "article_inline", "admin_manual", "newsletter_page"])
export const campaignStatusEnum = pgEnum("campaign_status", ["draft", "sending", "paused", "sent", "failed"])
export const emailSendStatusEnum = pgEnum("email_send_status", ["sending", "sent", "failed", "dry_run"])

export const subscribers = pgTable(
  "subscribers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    email: text("email").notNull().unique(),
    name: text("name"),
    status: subscriberStatusEnum("status").notNull().default("pending"),
    source: subscriberSourceEnum("source").notNull(),
    ref: text("ref"),
    tags: text("tags").array().notNull().default(sql`'{}'::text[]`),
    consentAt: timestamp("consent_at", { withTimezone: true, mode: "date" }),
    confirmedAt: timestamp("confirmed_at", { withTimezone: true, mode: "date" }),
    unsubscribedAt: timestamp("unsubscribed_at", { withTimezone: true, mode: "date" }),
    confirmTokenHash: text("confirm_token_hash"),
    unsubscribeToken: text("unsubscribe_token").notNull().unique(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
    notes: text("notes"),
  },
  (table) => [
    index("subscribers_status_idx").on(table.status),
    index("subscribers_confirm_token_hash_idx").on(table.confirmTokenHash),
  ]
)

export const emailCampaigns = pgTable("email_campaigns", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name"),
  subject: text("subject").notNull(),
  previewText: text("preview_text").notNull().default(""),
  bodyMarkdown: text("body_markdown").notNull(),
  linkedUpdateId: uuid("linked_update_id").references(() => updates.id, { onDelete: "set null" }),
  audience: text("audience").notNull().default("all_confirmed"),
  status: campaignStatusEnum("status").notNull().default("draft"),
  pauseReason: text("pause_reason"),
  recipientCount: integer("recipient_count").notNull().default(0),
  sentCount: integer("sent_count").notNull().default(0),
  failedCount: integer("failed_count").notNull().default(0),
  dryRunCount: integer("dry_run_count").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  startedAt: timestamp("started_at", { withTimezone: true, mode: "date" }),
  leaseUntil: timestamp("lease_until", { withTimezone: true, mode: "date" }),
  sentAt: timestamp("sent_at", { withTimezone: true, mode: "date" }),
})

export const emailSends = pgTable(
  "email_sends",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    campaignId: uuid("campaign_id").references(() => emailCampaigns.id, { onDelete: "cascade" }),
    subscriberId: uuid("subscriber_id").references(() => subscribers.id, { onDelete: "cascade" }),
    toEmail: text("to_email").notNull(),
    subject: text("subject").notNull(),
    status: emailSendStatusEnum("status").notNull(),
    error: text("error"),
    sentAt: timestamp("sent_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("email_sends_campaign_subscriber_idx").on(table.campaignId, table.subscriberId),
    index("email_sends_subscriber_idx").on(table.subscriberId),
    index("email_sends_sent_at_idx").on(table.sentAt),
  ]
)

export const signupAttempts = pgTable(
  "signup_attempts",
  {
    ip: text("ip").primaryKey(),
    attemptCount: integer("attempt_count").notNull().default(0),
    expiresAt: timestamp("expires_at", { withTimezone: true, mode: "date" }).notNull(),
  },
  (table) => [index("signup_attempts_expires_at_idx").on(table.expiresAt)]
)

export type SubscriberRow = typeof subscribers.$inferSelect
export type EmailCampaignRow = typeof emailCampaigns.$inferSelect
export type EmailSendRow = typeof emailSends.$inferSelect

export type UpdateRow = typeof updates.$inferSelect
export type NewUpdateRow = typeof updates.$inferInsert
export type SlugRedirectRow = typeof slugRedirects.$inferSelect
