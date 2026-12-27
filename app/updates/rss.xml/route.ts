import { buildUpdatesRssXml } from "@/lib/updates"

export const dynamic = "force-dynamic"

export async function GET() {
  return new Response(await buildUpdatesRssXml(), {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  })
}
