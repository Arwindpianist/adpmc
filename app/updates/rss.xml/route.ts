import { buildUpdatesRssXml } from "@/lib/updates"

export const dynamic = "force-static"

export function GET() {
  return new Response(buildUpdatesRssXml(), {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  })
}
