import Link from "next/link"
import { ArrowUp, FileText, Rss } from "lucide-react"

import { DitherAccent } from "@/components/site/site-dither"
import SubscribeCard from "@/components/subscribe/SubscribeCard"
import { Button } from "@/components/ui/button"
import ArticleBody from "@/components/updates/ArticleBody"
import ArticleShare from "@/components/updates/ArticleShare"
import ArticleToc from "@/components/updates/ArticleToc"
import BackToTop from "@/components/updates/BackToTop"
import ReadingProgress from "@/components/updates/ReadingProgress"
import UpdateBadges, { categoryLabel } from "@/components/updates/UpdateBadges"
import UpdateCard from "@/components/updates/UpdateCard"
import { formatDisplayDate, toIsoDate } from "@/lib/format"
import { siteUrl } from "@/lib/site-seo"
import type { UpdatePost } from "@/lib/updates"
import { cn } from "@/lib/utils"

const quietLink =
  "inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-1 text-[13px] text-muted-foreground underline-offset-4 transition-colors hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:gap-2 sm:text-sm"

function QuietLabel({ short, full }: { short: string; full: string }) {
  return (
    <>
      <span aria-hidden className="sm:hidden">
        {short}
      </span>
      <span className="sr-only sm:not-sr-only">{full}</span>
    </>
  )
}

const crumbLink =
  "inline-flex min-h-8 items-center rounded-sm text-muted-foreground underline-offset-4 hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"

export default function UpdateArticle({ post, related }: { post: UpdatePost; related: UpdatePost[] }) {
  const ctaHref = post.ctaUrl || "/book-call"
  const ctaLabel = post.ctaLabel || "Book a call"
  const canonical = `${siteUrl}/updates/${post.slug}`
  const hasToc = post.headings.length > 0
  const longTitle = post.title.length > 45
  const updatedAt =
    post.lastMajorUpdateAt && new Date(post.lastMajorUpdateAt) > new Date(post.publishedAt) ? post.lastMajorUpdateAt : null

  return (
    <article id="article-top" className="article-page page-pad">
      <ReadingProgress />
      <div className="mx-auto w-full site-width">
        <header className="surface-card grid overflow-hidden lg:grid-cols-[minmax(0,7fr)_minmax(0,3fr)]">
          {post.coverImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- cover URLs are editorial and may be any https host
            <img
              src={post.coverImageUrl}
              alt={post.title}
              className="h-36 w-full object-cover lg:order-last lg:h-full lg:min-h-full"
            />
          ) : (
            <DitherAccent
              pattern="aurora"
              intensity={0.6}
              className="hidden border-l border-border lg:order-last lg:block"
            />
          )}
          <div className="min-w-0 bg-card px-5 pb-4 pt-2 sm:px-8 sm:py-7 lg:px-12 lg:py-10">
            <nav aria-label="Breadcrumb">
              <ol className="flex min-w-0 items-center gap-2 text-[13px] text-muted-foreground sm:text-sm">
                <li className="shrink-0">
                  <Link href="/" className={crumbLink}>
                    Home
                  </Link>
                </li>
                <li aria-hidden>/</li>
                <li className="shrink-0">
                  <Link href="/updates" className={crumbLink}>
                    Focus &amp; Updates
                  </Link>
                </li>
                <li aria-hidden>/</li>
                <li className="min-w-0 truncate text-heading" aria-current="page">
                  {post.title}
                </li>
              </ol>
            </nav>
            <h1 tabIndex={-1} className={cn("article-title mt-1 sm:mt-4", longTitle && "article-title-long")}>
              {post.title}
            </h1>
            {post.summary ? <p className="article-lead mt-2.5 sm:mt-5">{post.summary}</p> : null}
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-border pt-2.5 leading-5 text-[13px] text-muted-foreground sm:mt-6 sm:gap-x-4 sm:pt-5 sm:text-sm">
              <span className="rounded-full border border-primary/20 bg-primary/10 px-3 py-0.5 text-xs font-semibold uppercase tracking-[0.12em] text-primary">
                {categoryLabel(post.category)}
              </span>
              <UpdateBadges post={updatedAt ? { ...post, isUpdated: false } : post} />
              {post.signOff ? (
                <span>
                  By <span className="font-medium text-heading">{post.signOff.name}</span>
                </span>
              ) : null}
              <span>
                Published <time dateTime={post.date}>{formatDisplayDate(post.date)}</time>
              </span>
              {updatedAt ? (
                <span>
                  Updated <time dateTime={toIsoDate(updatedAt)}>{formatDisplayDate(updatedAt)}</time>
                </span>
              ) : null}
              <span>{post.readingMinutes} min read</span>
            </div>
          </div>
        </header>

        <div className={cn("article-layout mx-auto mt-4 sm:mt-8 lg:mt-10", hasToc ? "article-layout-toc" : "article-layout-single")}>
          <div className="min-w-0 space-y-4 sm:space-y-6">
            {hasToc ? (
              <div className="lg:hidden">
                <ArticleToc headings={post.headings} variant="mobile" />
              </div>
            ) : null}

            {post.keyPoints.length > 0 ? (
              <section className="surface-card-soft article-card-pad py-6" aria-labelledby="key-points-heading">
                <h2 id="key-points-heading" className="card-title">
                  Key points
                </h2>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-[1.6] text-foreground marker:text-primary">
                  {post.keyPoints.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </section>
            ) : null}

            <div data-reading-body className="surface-card article-card-pad py-5 sm:py-10 lg:py-12">
              <ArticleBody html={post.html} signOff={post.signOff} className="mx-auto" />
              <SubscribeCard nested className="article-measure mx-auto mt-10" />
              <div className="article-measure mx-auto mt-8 border-t border-border pt-6">
                <ArticleShare url={canonical} title={post.title} />
              </div>
            </div>

            <section
              aria-labelledby="article-cta-heading"
              className="surface-card grid overflow-hidden md:grid-cols-[minmax(0,1fr)_11rem]"
            >
              <DitherAccent pattern="horizon" intensity={0.7} className="h-16 border-b border-border md:hidden" />
              <DitherAccent
                pattern="sunset"
                intensity={0.6}
                className="hidden border-l border-border md:order-last md:block"
              />
              <div className="min-w-0 bg-card p-5 sm:p-8">
                <p className="section-kicker">Next step</p>
                <h2 id="article-cta-heading" className="mt-2 text-balance text-2xl font-semibold leading-tight text-heading">
                  Let&apos;s talk about what this could look like for your office
                </h2>
                <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                  Tell us how your team works today and we&apos;ll help you work out a practical next step.
                </p>
                <Button asChild className="mt-6 h-auto w-full whitespace-normal py-2.5 text-center sm:w-auto">
                  <Link href={ctaHref}>{ctaLabel}</Link>
                </Button>
              </div>
            </section>

            <div className="grid grid-cols-[repeat(3,minmax(0,auto))] items-center justify-between gap-1 rounded-[16px] border border-border bg-card px-2 py-1 sm:flex sm:flex-wrap sm:justify-between sm:gap-x-4 sm:px-4">
              <div className="contents sm:flex sm:flex-wrap sm:gap-x-4">
                <a href={`/updates/${post.slug}.md`} className={quietLink}>
                  <FileText size={16} aria-hidden className="shrink-0" />
                  <QuietLabel short="Markdown" full="View as Markdown" />
                </a>
                <a href="/updates/rss.xml" className={quietLink}>
                  <Rss size={16} aria-hidden className="shrink-0" />
                  <QuietLabel short="RSS" full="Subscribe via RSS" />
                </a>
              </div>
              <BackToTop className={quietLink}>
                <ArrowUp size={16} aria-hidden className="shrink-0" />
                <QuietLabel short="Top" full="Back to top" />
              </BackToTop>
            </div>
          </div>

          {hasToc ? (
            <aside className="hidden self-stretch lg:block" aria-label="Article navigation">
              <ArticleToc
                headings={post.headings}
                variant="desktop"
                footer={<ArticleShare url={canonical} title={post.title} compact className="surface-card-soft p-4" />}
              />
            </aside>
          ) : null}
        </div>

        <section aria-labelledby="more-updates-heading" className="mt-12 rounded-[20px] border border-border bg-background p-4 sm:p-6 lg:mt-16 lg:p-8">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <h2 id="more-updates-heading" className="section-title">
              More updates
            </h2>
            <Link
              href="/updates"
              className="inline-flex min-h-11 items-center rounded-md text-sm font-medium text-primary underline underline-offset-4 hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Back to Focus &amp; Updates
            </Link>
          </div>
          {related.length > 0 ? (
            <div className="mt-5 grid gap-5 lg:grid-cols-3 lg:gap-6">
              {related.map((item, index) => (
                <UpdateCard key={item.slug} post={item} index={index} />
              ))}
            </div>
          ) : null}
        </section>
      </div>
    </article>
  )
}
