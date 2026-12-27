import { markdownHeaders } from "@/lib/http-vary"
import { homeMarkdown } from "@/lib/page-markdown"

export function GET() {
  return new Response(homeMarkdown(), { headers: markdownHeaders() })
}
