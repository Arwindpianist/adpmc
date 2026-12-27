import { markdownHeaders } from "@/lib/http-vary"
import { goLocalMarkdown } from "@/lib/page-markdown"

export function GET() {
  return new Response(goLocalMarkdown(), { headers: markdownHeaders() })
}
