import { markdownNotFoundBody } from "@/lib/markdown-not-found"
import { updatePostMarkdown } from "@/lib/page-markdown"

type RouteProps = {
  params: Promise<{ slug: string }>
}

const markdownHeaders = {
  "Content-Type": "text/markdown; charset=utf-8",
  Vary: "Accept, rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch",
}

export async function GET(request: Request, { params }: RouteProps) {
  const { slug: rawSlug } = await params
  const slug = rawSlug.replace(/\.md$/, "")
  const body = await updatePostMarkdown(slug)
  if (!body) {
    return new Response(markdownNotFoundBody, {
      status: 404,
      headers: markdownHeaders,
    })
  }
  if (typeof body !== "string") {
    return Response.redirect(new URL(`/updates/${body.redirect}.md`, request.url), 308)
  }

  return new Response(body, {
    headers: markdownHeaders,
  })
}
