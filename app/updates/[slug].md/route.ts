import { markdownNotFoundBody, updatePostMarkdown } from "@/lib/page-markdown"

type RouteProps = {
  params: Promise<{ slug: string }>
}

export async function GET(_request: Request, { params }: RouteProps) {
  const { slug: rawSlug } = await params
  const slug = rawSlug.replace(/\.md$/, "")
  const body = updatePostMarkdown(slug)
  if (!body) {
    return new Response(markdownNotFoundBody, {
      status: 404,
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        Vary: "Accept, rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch",
      },
    })
  }

  return new Response(body, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Vary: "Accept, rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch",
    },
  })
}
