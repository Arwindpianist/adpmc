import { desc, eq } from "drizzle-orm"

import { db } from "@/lib/db"
import { updates } from "@/lib/db/schema"
import { audienceCounts, DAILY_SEND_LIMIT } from "@/lib/email/campaigns"

export async function composerData() {
  const [audience, posts] = await Promise.all([
    audienceCounts(),
    db
      .select({ id: updates.id, slug: updates.slug, title: updates.title, summary: updates.summary })
      .from(updates)
      .where(eq(updates.status, "active"))
      .orderBy(desc(updates.publishedAt)),
  ])
  return { audience, posts, dailyLimit: DAILY_SEND_LIMIT }
}
