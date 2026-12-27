import { pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core"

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

export type UpdateRow = typeof updates.$inferSelect
export type NewUpdateRow = typeof updates.$inferInsert
export type SlugRedirectRow = typeof slugRedirects.$inferSelect
