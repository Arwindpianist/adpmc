import { notFound, permanentRedirect } from "next/navigation"

import UpdateArticle from "@/components/updates/UpdateArticle"
import { getBlogPostingJsonLd } from "@/lib/site-seo"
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

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <UpdateArticle post={post} related={related} />
    </>
  )
}
