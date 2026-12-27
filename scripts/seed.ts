import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { neon } from "@neondatabase/serverless"
import { drizzle } from "drizzle-orm/neon-http"
import { eq } from "drizzle-orm"
import matter from "gray-matter"

import { appMeta, updates } from "../lib/db/schema.ts"
import { loadLocalEnv } from "./load-env.ts"

loadLocalEnv()

const connectionString = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL
if (!connectionString) {
  throw new Error("DATABASE_URL_UNPOOLED or DATABASE_URL is required to seed updates")
}

const sql = neon(connectionString)
const db = drizzle(sql)

const updatesDir = join(process.cwd(), "content", "updates")

const ctaLabels: Record<string, string> = {
  "/contact?topic=go-local": "Book an audit",
  "/go-local#packages": "See packages",
  "/go-local": "See Go Local",
  "/book-call": "Book a call",
}

function asString(value: unknown, fallback = ""): string {
  if (typeof value === "string") return value
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  if (typeof value === "number") return String(value)
  return fallback
}

function parseCategory(value: unknown): "focus" | "notes" | "offerings" {
  if (value === "focus" || value === "notes" || value === "offerings") return value
  return "notes"
}

function stripLeadingTitle(markdown: string): string {
  return markdown.replace(/^\s*#\s+[^\n]+\n+/, "").trim()
}

function publishedAtFromDate(date: string): Date {
  return new Date(`${date}T00:00:00+08:00`)
}

const seededSlugs = new Set([
  "from-datacenter-back-to-office-2027",
  "local-office-ai-and-storage-stack-overview",
  "what-belongs-in-the-office-vs-cloud",
])
const SEED_KEY = "updates_seeded"
const seeded = await db.select({ key: appMeta.key }).from(appMeta).where(eq(appMeta.key, SEED_KEY)).limit(1)
if (seeded.length > 0) {
  console.log("Seed skipped: updates were already seeded")
  process.exit(0)
}

const files = readdirSync(updatesDir).filter((file) => file.endsWith(".md") && seededSlugs.has(file.replace(/\.md$/, "")))
let inserted = 0
let skipped = 0

for (const filename of files) {
  const slug = filename.replace(/\.md$/, "")
  const existing = await db.select({ id: updates.id }).from(updates).where(eq(updates.slug, slug)).limit(1)
  if (existing.length > 0) {
    skipped += 1
    continue
  }

  const raw = readFileSync(join(updatesDir, filename), "utf8")
  const parsed = matter(raw)
  const data = parsed.data as Record<string, unknown>
  const date = asString(data.date, "2026-12-27")
  const ctaUrl = asString(data.cta) || null
  const publishedAt = publishedAtFromDate(date)

  await db.insert(updates).values({
    slug,
    title: asString(data.title, slug),
    category: parseCategory(data.category),
    summary: asString(data.summary).slice(0, 240),
    body: stripLeadingTitle(parsed.content),
    keyPoints: null,
    ctaLabel: ctaUrl ? ctaLabels[ctaUrl] ?? "Continue" : null,
    ctaUrl,
    coverImageUrl: null,
    status: asString(data.draft) === "true" || data.draft === true ? "inactive" : "active",
    publishedAt,
    createdAt: publishedAt,
    updatedAt: publishedAt,
    lastMajorUpdateAt: null,
  }).onConflictDoNothing({ target: updates.slug })
  inserted += 1
}

await db.insert(appMeta).values({ key: SEED_KEY, value: new Date().toISOString() }).onConflictDoNothing()

console.log(`Seed complete: inserted ${inserted}, skipped ${skipped}`)
