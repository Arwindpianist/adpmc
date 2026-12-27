import { markdownHeaders } from "@/lib/http-vary"
import { updatesIndexMarkdown } from "@/lib/page-markdown"

export async function GET() {
  return new Response(await updatesIndexMarkdown(), { headers: markdownHeaders() })
}
