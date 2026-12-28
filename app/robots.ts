import type { MetadataRoute } from "next"

import { siteUrl } from "@/lib/site-seo"

const agents = ["*", "GPTBot", "Google-Extended", "ChatGPT-User", "ClaudeBot", "anthropic-ai", "PerplexityBot", "CCBot"]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: agents.map((userAgent) => ({
      userAgent,
      allow: "/",
      disallow: ["/admin", "/admin/", "/subscribe", "/unsubscribe", "/api/unsubscribe"],
    })),
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  }
}
