import { markdownHeaders } from "@/lib/http-vary"
import { markdownNotFoundBody } from "@/lib/markdown-not-found"
import { updatePostMarkdown } from "@/lib/page-markdown"

type RouteProps = {
  params: Promise<{ slug: string }>
}

export async function GET(_request: Request, { params }: RouteProps) {
  const { slug } = await params
  const body = await updatePostMarkdown(slug)
  if (!body) {
    return new Response(markdownNotFoundBody, { status: 404, headers: markdownHeaders() })
  }
  if (typeof body !== "string") {
    return Response.redirect(new URL(`/updates/${body.redirect}.md`, _request.url), 308)
  }
  return new Response(body, { headers: markdownHeaders() })
}
