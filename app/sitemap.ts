import type { MetadataRoute } from "next"

import { PUBLIC_SITEMAP_PATHS } from "@/lib/llms-txt"
import { getRouteLastmod, siteUrl } from "@/lib/site-seo"
import { getPublishedUpdates } from "@/lib/updates"

export const dynamic = "force-dynamic"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPublishedUpdates()
  const staticEntries = PUBLIC_SITEMAP_PATHS.map((path) => ({
    url: path === "/" ? siteUrl : `${siteUrl}${path}`,
    lastModified: getRouteLastmod(path) ?? "2027-01-08",
    changeFrequency: "daily" as const,
    priority: 1,
  }))

  const updateEntries = posts.map((post) => ({
    url: `${siteUrl}/updates/${post.slug}`,
    lastModified: post.updated,
    changeFrequency: "daily" as const,
    priority: 1,
  }))

  return [...staticEntries, ...updateEntries]
}
