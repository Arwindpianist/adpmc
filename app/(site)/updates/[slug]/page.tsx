import { notFound, permanentRedirect } from "next/navigation"

import UpdateArticle from "@/components/updates/UpdateArticle"
import { getBlogPostingJsonLd, getBreadcrumbTrailJsonLd } from "@/lib/site-seo"
import { getPublishedUpdateSlugs, getRelatedUpdates, resolvePublicUpdate } from "@/lib/updates"

type UpdatePageProps = {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const slugs = await getPublishedUpdateSlugs()
  return slugs.map((slug) => ({ slug }))
}

export const dynamicParams = true

export default async function UpdatePostPage({ params }: UpdatePageProps) {
  const { slug } = await params
  const resolved = await resolvePublicUpdate(slug)
  if (resolved.type === "redirect") {
    permanentRedirect(`/updates/${resolved.slug}`)
  }
  if (resolved.type !== "post") notFound()
  const post = resolved.post
  const related = await getRelatedUpdates(post, 3)
  const jsonLd = getBlogPostingJsonLd({
    slug: post.slug,
    title: post.title,
    description: post.summary,
    datePublished: post.date,
    dateModified: post.updated,
  })

  const breadcrumb = getBreadcrumbTrailJsonLd([
    { name: "Home", path: "/" },
    { name: "Focus & Updates", path: "/updates" },
    { name: post.title, path: `/updates/${post.slug}` },
  ])
  const serialize = (value: Record<string, unknown>) => JSON.stringify(value).replace(/</g, "\\u003c")

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialize(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialize(breadcrumb) }} />
      <UpdateArticle post={post} related={related} />
    </>
  )
}
