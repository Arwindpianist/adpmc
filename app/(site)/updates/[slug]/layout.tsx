import type { Metadata } from "next"

import { buildUpdateArticleMetadata, siteUrl } from "@/lib/site-seo"
import { getUpdateBySlug } from "@/lib/updates"

type LayoutProps = {
  children: React.ReactNode
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: LayoutProps): Promise<Metadata> {
  const { slug } = await params
  const post = getUpdateBySlug(slug)
  if (!post) {
    return { title: "Update" }
  }
  return buildUpdateArticleMetadata({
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
