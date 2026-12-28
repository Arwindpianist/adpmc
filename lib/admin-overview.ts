import { count, desc, eq, gte, inArray, sql } from "drizzle-orm"

import { db } from "@/lib/db"
import { emailCampaigns, subscribers, updates } from "@/lib/db/schema"
import { DAILY_SEND_LIMIT, sendsToday, toCampaignView } from "@/lib/email/campaigns"
import { isDryRun } from "@/lib/email/sender"
import { maskEmail } from "@/lib/email/shared"

const DAY_MS = 24 * 60 * 60 * 1000

const countWhere = (condition: ReturnType<typeof sql>) => sql<number>`count(*) filter (where ${condition})`.mapWith(Number)

export async function getAdminOverview(now = new Date()) {
  const weekAgo = new Date(now.getTime() - 7 * DAY_MS)
  const monthAgo = new Date(now.getTime() - 30 * DAY_MS)
  const week = weekAgo.toISOString()
  const month = monthAgo.toISOString()

  const [updateCounts, latestUpdates, [subscriberCounts], recentSignups, sources, sentToday, [lastCampaign], openCampaigns] =
    await Promise.all([
      db.select({ status: updates.status, value: count() }).from(updates).groupBy(updates.status),
      db
        .select({ id: updates.id, slug: updates.slug, title: updates.title, publishedAt: updates.publishedAt })
        .from(updates)
        .where(eq(updates.status, "active"))
        .orderBy(desc(updates.publishedAt))
        .limit(5),
      db
        .select({
          confirmed: countWhere(sql`${subscribers.status} = 'confirmed'`),
          pending: countWhere(sql`${subscribers.status} = 'pending'`),
          unsubscribed: countWhere(sql`${subscribers.status} = 'unsubscribed'`),
          confirmed7: countWhere(sql`${subscribers.status} = 'confirmed' and ${subscribers.confirmedAt} >= ${week}::timestamptz`),
          confirmed30: countWhere(sql`${subscribers.status} = 'confirmed' and ${subscribers.confirmedAt} >= ${month}::timestamptz`),
          stalePending: countWhere(
            sql`${subscribers.status} = 'pending' and coalesce(${subscribers.consentAt}, ${subscribers.createdAt}) < ${week}::timestamptz`
          ),
        })
        .from(subscribers),
      db
        .select({ id: subscribers.id, email: subscribers.email, source: subscribers.source, status: subscribers.status, createdAt: subscribers.createdAt })
        .from(subscribers)
        .orderBy(desc(subscribers.createdAt))
        .limit(5),
      db
        .select({ source: subscribers.source, ref: subscribers.ref, value: count() })
        .from(subscribers)
        .where(gte(subscribers.createdAt, monthAgo))
        .groupBy(subscribers.source, subscribers.ref)
        .orderBy(desc(count())),
      sendsToday(),
      db.select().from(emailCampaigns).orderBy(desc(emailCampaigns.createdAt)).limit(1),
      db
        .select()
        .from(emailCampaigns)
        .where(inArray(emailCampaigns.status, ["paused", "sending"]))
        .orderBy(desc(emailCampaigns.createdAt)),
    ])

  const paused = openCampaigns.map((row) => toCampaignView(row, now)).filter((campaign) => campaign.status === "paused")

  return {
    updates: {
      published: updateCounts.find((row) => row.status === "active")?.value ?? 0,
      drafts: updateCounts.find((row) => row.status === "inactive")?.value ?? 0,
      latest: latestUpdates.map((row) => ({ ...row, publishedAt: row.publishedAt.toISOString() })),
    },
    subscribers: subscriberCounts,
    recentSignups: recentSignups.map((row) => ({ ...row, email: maskEmail(row.email), createdAt: row.createdAt.toISOString() })),
    sources,
    sentToday,
    dailyLimit: DAILY_SEND_LIMIT,
    lastCampaign: lastCampaign ? toCampaignView(lastCampaign, now) : null,
    paused: paused.filter((campaign) => campaign.pauseReason !== "daily_limit"),
    capped: paused.filter((campaign) => campaign.pauseReason === "daily_limit"),
    dryRun: isDryRun(),
  }
}
