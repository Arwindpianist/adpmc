import Link from "next/link"
import { notFound } from "next/navigation"

import { DitherPanel } from "@/components/site/site-dither"
import { Button } from "@/components/ui/button"
import { getBlogPostingJsonLd } from "@/lib/site-seo"
import { getPublishedUpdateSlugs, getRelatedUpdate, getUpdateBySlug } from "@/lib/updates"

type UpdatePageProps = {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return getPublishedUpdateSlugs().map((slug) => ({ slug }))
}

export const dynamicParams = false

export default async function UpdatePostPage({ params }: UpdatePageProps) {
  const { slug } = await params
  const post = getUpdateBySlug(slug)
  if (!post) notFound()
  const related = getRelatedUpdate(post)
  const jsonLd = getBlogPostingJsonLd({
    slug: post.slug,
    title: post.title,
    description: post.summary,
    datePublished: post.date,
    dateModified: post.updated,
  })

  return (
    <article className="px-4 py-14 sm:px-6 lg:px-10 xl:px-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <DitherPanel pattern="aurora" className="surface-card mx-auto w-full site-width rounded-[2.5rem] px-6 py-8 sm:px-10 lg:px-12">
        <p className="section-kicker">
          {post.category} · {post.status}
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-0.04em] text-heading">{post.title}</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Published {post.date}
          {post.updated !== post.date ? ` · Updated ${post.updated}` : ""}
        </p>
        <p className="mt-4 text-base leading-8 text-muted-foreground">{post.summary}</p>
        <div className="prose-office mt-8" dangerouslySetInnerHTML={{ __html: post.html }} />
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild>
            <Link href={post.cta ?? "/contact?topic=go-local"}>Book an audit</Link>
          </Button>
          <Button asChild variant="secondary">
            <a href={`/updates/${post.slug}.md`}>Markdown</a>
          </Button>
        </div>
        {related ? (
          <p className="mt-8 text-sm text-muted-foreground">
            Related:{" "}
            <Link href={`/updates/${related.slug}`} className="text-primary underline">
              {related.title}
            </Link>
          </p>
        ) : null}
      </DitherPanel>
    </article>
  )
}
