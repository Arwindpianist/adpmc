import { markdownHeaders } from "@/lib/http-vary"
import { updatesIndexMarkdown } from "@/lib/page-markdown"

export function GET() {
  return new Response(updatesIndexMarkdown(), { headers: markdownHeaders() })
}
