import { markdownHeaders } from "@/lib/http-vary"
import { markdownNotFoundBody, updatePostMarkdown } from "@/lib/page-markdown"

type RouteProps = {
  params: Promise<{ slug: string }>
}

export async function GET(_request: Request, { params }: RouteProps) {
  const { slug } = await params
  const body = updatePostMarkdown(slug)
  if (!body) {
    return new Response(markdownNotFoundBody, { status: 404, headers: markdownHeaders() })
  }
  return new Response(body, { headers: markdownHeaders() })
}
