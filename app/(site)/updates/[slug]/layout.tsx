import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { buildUpdateArticleMetadata, siteUrl } from "@/lib/site-seo"
import { resolvePublicUpdate } from "@/lib/updates"

type LayoutProps = {
  children: React.ReactNode
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: LayoutProps): Promise<Metadata> {
  const { slug } = await params
  const resolved = await resolvePublicUpdate(slug)
  if (resolved.type === "redirect") {
    return { title: "Update", robots: { index: false, follow: false } }
  }
  if (resolved.type !== "post") notFound()
  const post = resolved.post
  return buildUpdateArticleMetadata({
    slug: post.slug,
    title: post.title,
    description: post.summary,
    canonical: `${siteUrl}/updates/${post.slug}`,
    datePublished: post.date,
    lastUpdated: post.updated,
  })
}

export default function UpdatePostLayout({ children }: LayoutProps) {
  return children
}
