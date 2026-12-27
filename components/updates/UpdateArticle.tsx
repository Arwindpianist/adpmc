import Link from "next/link"

import { DitherPanel } from "@/components/site/site-dither"
import ArticleToc from "@/components/updates/ArticleToc"
import UpdateBadges, { categoryLabel } from "@/components/updates/UpdateBadges"
import { Button } from "@/components/ui/button"
import { formatDisplayDate } from "@/lib/format"
import type { UpdatePost } from "@/lib/updates"

export default function UpdateArticle({ post, related }: { post: UpdatePost; related: UpdatePost[] }) {
  const ctaHref = post.ctaUrl || "/book-call"
  const ctaLabel = post.ctaLabel || "Book a call"
  const showUpdated = Boolean(post.lastMajorUpdateAt)

  return (
    <article className="page-pad section-space">
      <div className="mx-auto grid w-full site-width gap-8 lg:grid-cols-[minmax(0,1fr)_16.5rem] lg:items-stretch">
        <div className="min-w-0 space-y-6">
          <DitherPanel pattern="aurora" className="surface-card px-5 py-8 md:px-6">
            <div className="flex flex-wrap items-center gap-3">
              <p className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.16em] text-primary">
                {categoryLabel(post.category)}
              </p>
              <UpdateBadges post={post} />
            </div>
            <h1 className="page-title mt-3">{post.title}</h1>
            <p className="reading-body mt-4 max-w-[70ch] text-muted-foreground">{post.summary}</p>
            <p className="mt-4 text-sm text-muted-foreground">
              Published {formatDisplayDate(post.date)}
              {showUpdated && post.lastMajorUpdateAt ? ` · Updated ${formatDisplayDate(post.lastMajorUpdateAt)}` : ""}
              {` · ${post.readingMinutes} min read`}
            </p>
            {post.coverImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- cover URLs are editorial and may be any https host
              <img
                src={post.coverImageUrl}
                alt={post.title}
                className="mt-6 max-h-[28rem] w-full rounded-[1.25rem] object-cover"
              />
            ) : null}
          </DitherPanel>

          <div className="lg:hidden">
            <ArticleToc headings={post.headings} variant="mobile" />
          </div>

          {post.keyPoints.length > 0 ? (
            <section className="surface-card-soft p-5 md:p-6" aria-labelledby="key-points-heading">
              <h2 id="key-points-heading" className="card-title">
                Key points
              </h2>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-[1.6] text-foreground">
                {post.keyPoints.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </section>
          ) : null}

          <div className="surface-card px-5 py-8 md:px-6">
            <div className="prose-office article-measure" dangerouslySetInnerHTML={{ __html: post.html }} />
          </div>

          <DitherPanel pattern="sunset" className="surface-card p-5 md:p-6">
            <p className="section-kicker">Next step</p>
            <h2 className="card-title mt-2">{ctaLabel}</h2>
            <p className="mt-3 max-w-[65ch] text-sm leading-6 text-muted-foreground">
              Calculator and package figures stay illustrative until an audit. Email and specialist SaaS can remain in the
              cloud.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button asChild>
                <Link href={ctaHref}>{ctaLabel}</Link>
              </Button>
              <Button asChild variant="secondary">
                <a href={`/updates/${post.slug}.md`}>Markdown</a>
              </Button>
              <Button asChild variant="ghost">
                <a href="/updates/rss.xml">RSS</a>
              </Button>
            </div>
          </DitherPanel>

          {related.length > 0 ? (
            <section aria-labelledby="more-updates-heading">
              <h2 id="more-updates-heading" className="section-title">
                More updates
              </h2>
              <div className="card-grid mt-5 md:grid-cols-2">
                {related.map((item) => (
                  <DitherPanel key={item.slug} pattern="clouds" className="surface-card-soft p-5">
                    <p className="section-kicker">{categoryLabel(item.category)}</p>
                    <h3 className="card-title mt-3">
                      <Link href={`/updates/${item.slug}`} className="inline-flex min-h-11 items-center">
                        {item.title}
                      </Link>
                    </h3>
                    <p className="mt-3 text-sm leading-6 text-muted-foreground">{item.summary}</p>
                  </DitherPanel>
                ))}
              </div>
            </section>
          ) : null}

          <p>
            <Link href="/updates" className="inline-flex min-h-11 items-center text-primary underline">
              Back to Focus & Updates
            </Link>
          </p>
        </div>

        <aside className="hidden self-stretch lg:block">
          <ArticleToc headings={post.headings} variant="desktop" />
        </aside>
      </div>
    </article>
  )
}
