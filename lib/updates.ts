import { desc, eq } from "drizzle-orm"
import { unstable_cache } from "next/cache"

import { db } from "@/lib/db"
import { slugRedirects, updates, type UpdateRow } from "@/lib/db/schema"
import { estimateReadingMinutes, isWithinDays, toIsoDate } from "@/lib/format"
import { escapeXml, renderArticle, type ArticleSignOff } from "@/lib/markdown"
import { siteName, siteUrl } from "@/lib/site-seo"

export type UpdateCategory = "focus" | "notes" | "offerings"
export type UpdateStatus = "active" | "inactive"

export type UpdatePost = {
  id: string
  slug: string
  title: string
  category: UpdateCategory
  summary: string
  body: string
  html: string
  keyPoints: string[]
  ctaLabel: string | null
  ctaUrl: string | null
  coverImageUrl: string | null
  status: UpdateStatus
  publishedAt: string
  createdAt: string
  updatedAt: string
  lastMajorUpdateAt: string | null
  date: string
  updated: string
  sortAt: string
  sortDate: string
  readingMinutes: number
  isNew: boolean
  isUpdated: boolean
  headings: { id: string; text: string }[]
  signOff: ArticleSignOff | null
}

export const UPDATES_CACHE_TAG = "updates"

function laterDate(a: Date, b: Date | null): Date {
  if (!b) return a
  return b.getTime() > a.getTime() ? b : a
}

export function mapUpdateRow(row: UpdateRow, now = new Date()): UpdatePost {
  const publishedAt = row.publishedAt
  const lastMajorUpdateAt = row.lastMajorUpdateAt
  const sortAt = laterDate(publishedAt, lastMajorUpdateAt)
  const keyPoints = (row.keyPoints ?? []).map((item) => item.trim()).filter(Boolean)
  const body = row.body.trim()
  const rendered = renderArticle(body)
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    summary: row.summary,
    body,
    html: rendered.html,
    keyPoints,
    ctaLabel: row.ctaLabel,
    ctaUrl: row.ctaUrl,
    coverImageUrl: row.coverImageUrl,
    status: row.status,
    publishedAt: publishedAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    lastMajorUpdateAt: lastMajorUpdateAt ? lastMajorUpdateAt.toISOString() : null,
    date: toIsoDate(publishedAt),
    updated: toIsoDate(lastMajorUpdateAt ?? row.updatedAt ?? publishedAt),
    sortAt: sortAt.toISOString(),
    sortDate: toIsoDate(sortAt),
    readingMinutes: estimateReadingMinutes(body),
    isNew: isWithinDays(publishedAt, 14, now),
    isUpdated: isWithinDays(lastMajorUpdateAt, 14, now),
    headings: rendered.headings,
    signOff: rendered.signOff,
  }
}

function sortByActivity(posts: UpdatePost[]): UpdatePost[] {
  return [...posts].sort((a, b) => b.sortAt.localeCompare(a.sortAt))
}

async function loadActiveUpdates(): Promise<UpdatePost[]> {
  const rows = await db.select().from(updates).where(eq(updates.status, "active"))
  return sortByActivity(rows.map((row) => mapUpdateRow(row)))
}

const getCachedActiveUpdates = unstable_cache(loadActiveUpdates, ["active-updates-v2"], {
  tags: [UPDATES_CACHE_TAG],
  revalidate: 3600,
})

export async function getPublishedUpdates(): Promise<UpdatePost[]> {
  return getCachedActiveUpdates()
}

export async function getPublishedUpdateSlugs(): Promise<string[]> {
  const posts = await getPublishedUpdates()
  return posts.map((post) => post.slug)
}

export async function getUpdateBySlug(slug: string): Promise<UpdatePost | undefined> {
  const posts = await getPublishedUpdates()
  return posts.find((post) => post.slug === slug)
}

export async function getLatestUpdates(limit = 3): Promise<UpdatePost[]> {
  const posts = await getPublishedUpdates()
  return posts.slice(0, limit)
}

export async function getRelatedUpdates(post: UpdatePost, limit = 3): Promise<UpdatePost[]> {
  const posts = await getPublishedUpdates()
  const sameCategory = posts.filter((item) => item.category === post.category && item.slug !== post.slug)
  if (sameCategory.length >= limit) return sameCategory.slice(0, limit)
  const extras = posts.filter((item) => item.slug !== post.slug && item.category !== post.category)
  return [...sameCategory, ...extras].slice(0, limit)
}

export async function resolvePublicUpdate(slug: string): Promise<
  | { type: "post"; post: UpdatePost }
  | { type: "redirect"; slug: string }
  | { type: "missing" }
> {
  const post = await getUpdateBySlug(slug)
  if (post) return { type: "post", post }

  const redirectRows = await db
    .select({
      oldSlug: slugRedirects.oldSlug,
      updateId: slugRedirects.updateId,
      currentSlug: updates.slug,
      status: updates.status,
    })
    .from(slugRedirects)
    .innerJoin(updates, eq(slugRedirects.updateId, updates.id))
    .where(eq(slugRedirects.oldSlug, slug))
    .limit(1)

  const redirect = redirectRows[0]
  if (redirect?.status === "active") {
    return { type: "redirect", slug: redirect.currentSlug }
  }
  return { type: "missing" }
}

export async function getAllUpdatesForAdmin() {
  const rows = await db.select().from(updates).orderBy(desc(updates.updatedAt))
  return rows.map((row) => mapUpdateRow(row))
}

export async function getAdminUpdateById(id: string) {
  const rows = await db.select().from(updates).where(eq(updates.id, id)).limit(1)
  return rows[0] ? mapUpdateRow(rows[0]) : undefined
}

export async function slugIsTaken(slug: string, excludeId?: string) {
  const existing = await db.select({ id: updates.id }).from(updates).where(eq(updates.slug, slug)).limit(1)
  if (existing[0] && existing[0].id !== excludeId) return true
  const redirects = await db
    .select({ updateId: slugRedirects.updateId })
    .from(slugRedirects)
    .where(eq(slugRedirects.oldSlug, slug))
    .limit(1)
  if (redirects[0] && redirects[0].updateId !== excludeId) return true
  return false
}

export function updateMarkdownSource(post: UpdatePost): string {
  const frontmatter = [
    "---",
    `title: ${post.title}`,
    `date: ${post.date}`,
    `updated: ${post.updated}`,
    `category: ${post.category}`,
    `summary: ${post.summary}`,
    `status: ${post.status}`,
    `canonical: ${siteUrl}/updates/${post.slug}`,
    "---",
    "",
    post.body,
    "",
  ]
  return frontmatter.join("\n")
}

export async function buildUpdatesRssXml(): Promise<string> {
  const posts = await getPublishedUpdates()
  const items = posts
    .map((post) => {
      const link = `${siteUrl}/updates/${post.slug}`
      return [
        "    <item>",
        `      <title>${escapeXml(post.title)}</title>`,
        `      <link>${link}</link>`,
        `      <guid>${link}</guid>`,
        `      <pubDate>${new Date(post.sortAt).toUTCString()}</pubDate>`,
        `      <description>${escapeXml(post.summary)}</description>`,
        "    </item>",
      ].join("\n")
    })
    .join("\n")

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0">',
    "  <channel>",
    `    <title>${escapeXml(siteName)} — Focus & Updates</title>`,
    `    <link>${siteUrl}/updates</link>`,
    "    <description>Focus notes and office IT updates from Arwindpianist Multimedia & Consulting.</description>",
    `    <language>en-my</language>`,
    items,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n")
}

export async function getUpdateSeo(slug: string) {
  const post = await getUpdateBySlug(slug)
  if (!post) return undefined
  return {
    canonical: `${siteUrl}/updates/${post.slug}`,
    title: post.title,
    description: post.summary,
    lastUpdated: post.updated,
    datePublished: post.date,
  }
}

export { slugifyTitle } from "@/lib/update-slug"

export async function listRedirectsForUpdate(updateId: string) {
  return db.select().from(slugRedirects).where(eq(slugRedirects.updateId, updateId))
}

