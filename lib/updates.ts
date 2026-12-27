import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import matter from "gray-matter"

import { estimateReadingMinutes } from "@/lib/format"
import { escapeXml, markdownToSafeHtml } from "@/lib/markdown"
import { siteName, siteUrl } from "@/lib/site-seo"

export type UpdateCategory = "focus" | "notes" | "offerings"

export type UpdateFrontmatter = {
  title: string
  date: string
  updated: string
  category: UpdateCategory
  summary: string
  status: string
  pinned: boolean
  draft: boolean
  related?: string
  cta?: string
}

export type UpdatePost = UpdateFrontmatter & {
  slug: string
  body: string
  html: string
  readingMinutes: number
}

const updatesDir = join(process.cwd(), "content", "updates")

function isProduction(): boolean {
  return process.env.NODE_ENV === "production"
}

function asString(value: unknown, fallback = ""): string {
  if (typeof value === "string") return value
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  if (typeof value === "number") return String(value)
  return fallback
}

function asBoolean(value: unknown, fallback = false): boolean {
  if (typeof value === "boolean") return value
  if (value === "true") return true
  if (value === "false") return false
  return fallback
}

function parseCategory(value: unknown): UpdateCategory {
  if (value === "focus" || value === "notes" || value === "offerings") return value
  return "notes"
}

function readPostFile(filename: string): UpdatePost | null {
  if (!filename.endsWith(".md")) return null
  const slug = filename.replace(/\.md$/, "")
  const raw = readFileSync(join(updatesDir, filename), "utf8")
  const parsed = matter(raw)
  const data = parsed.data as Record<string, unknown>
  const post: UpdatePost = {
    slug,
    title: asString(data.title, slug),
    date: asString(data.date),
    updated: asString(data.updated, asString(data.date)),
    category: parseCategory(data.category),
    summary: asString(data.summary),
    status: asString(data.status, "available"),
    pinned: asBoolean(data.pinned),
    draft: asBoolean(data.draft),
    related: asString(data.related) || undefined,
    cta: asString(data.cta) || undefined,
    body: parsed.content.trim(),
    html: markdownToSafeHtml(parsed.content).replace(/^\s*<h1>[\s\S]*?<\/h1>/, ""),
    readingMinutes: estimateReadingMinutes(parsed.content),
  }
  return post
}

function readAllPosts(): UpdatePost[] {
  let files: string[] = []
  try {
    files = readdirSync(updatesDir)
  } catch {
    return []
  }
  return files
    .map(readPostFile)
    .filter((post): post is UpdatePost => Boolean(post))
}

function isPublished(post: UpdatePost): boolean {
  if (isProduction() && post.draft) return false
  return !post.draft
}

function sortNewestFirst(posts: UpdatePost[]): UpdatePost[] {
  return [...posts].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
    return b.date.localeCompare(a.date)
  })
}

/** Published posts, newest first. Drafts are excluded in production and also hidden in development unless needed later. */
export function getPublishedUpdates(): UpdatePost[] {
  return sortNewestFirst(readAllPosts().filter(isPublished))
}

export function getPublishedUpdateSlugs(): string[] {
  return getPublishedUpdates().map((post) => post.slug)
}

export function getUpdateBySlug(slug: string): UpdatePost | undefined {
  return getPublishedUpdates().find((post) => post.slug === slug)
}

export function getRelatedUpdate(post: UpdatePost): UpdatePost | undefined {
  if (!post.related) return undefined
  return getUpdateBySlug(post.related)
}

export function getLatestUpdates(limit = 3): UpdatePost[] {
  return [...getPublishedUpdates()]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, limit)
}

export function getUpdateLastmod(slug: string): string | undefined {
  return getUpdateBySlug(slug)?.updated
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

export function buildUpdatesRssXml(): string {
  const posts = [...getPublishedUpdates()].sort((a, b) => b.date.localeCompare(a.date))
  const items = posts
    .map((post) => {
      const link = `${siteUrl}/updates/${post.slug}`
      return [
        "    <item>",
        `      <title>${escapeXml(post.title)}</title>`,
        `      <link>${link}</link>`,
        `      <guid>${link}</guid>`,
        `      <pubDate>${new Date(`${post.date}T00:00:00+08:00`).toUTCString()}</pubDate>`,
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

export function getUpdateSeo(slug: string) {
  const post = getUpdateBySlug(slug)
  if (!post) return undefined
  return {
    canonical: `${siteUrl}/updates/${post.slug}`,
    title: post.title,
    description: post.summary,
    lastUpdated: post.updated,
    datePublished: post.date,
  }
}
