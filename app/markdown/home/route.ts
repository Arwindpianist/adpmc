import { markdownHeaders } from "@/lib/http-vary"
import { homeMarkdown } from "@/lib/page-markdown"

export async function GET() {
  return new Response(await homeMarkdown(), { headers: markdownHeaders() })
}
