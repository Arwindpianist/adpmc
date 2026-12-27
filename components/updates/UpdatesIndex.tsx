"use client"

import { useMemo, useState } from "react"
import Link from "next/link"

import { DitherPanel } from "@/components/site/site-dither"
import { Button } from "@/components/ui/button"
import type { DitherPattern } from "@/components/ui/dither"
import UpdateBadges from "@/components/updates/UpdateBadges"
import { formatDisplayDate } from "@/lib/format"
import type { FocusContent } from "@/lib/focus"
import type { UpdatePost } from "@/lib/updates"

const postPatterns: DitherPattern[] = ["sunset", "aurora", "veil", "dunes", "moonrise", "clouds"]

const categories = ["all", "focus", "notes", "offerings"] as const
const categoryLabels = {
  all: "All",
  focus: "Focus",
  notes: "Notes",
  offerings: "Offerings",
} as const

function updateSecondaryCtaLabel(href: string) {
  if (href.startsWith("/contact")) return "Book an audit"
  if (href.includes("#packages")) return "See packages"
  if (href.startsWith("/go-local")) return "See Go Local"
  return "Continue"
}

export default function UpdatesIndex({
  focus,
  posts,
}: {
  focus: FocusContent
  posts: UpdatePost[]
}) {
  const [category, setCategory] = useState<(typeof categories)[number]>("all")
  const filtered = useMemo(
    () => (category === "all" ? posts : posts.filter((post) => post.category === category)),
    [category, posts]
  )

  return (
    <div className="page-pad section-space">
      <div className="mx-auto w-full site-width space-y-8">
        <DitherPanel pattern="aurora" interactive className="surface-card p-5 md:p-6">
          <p className="section-kicker">Current focus · {focus.month}</p>
          <h1 className="page-title mt-3">{focus.headline}</h1>
          <p className="lead-copy mt-4">{focus.summary}</p>
          <p className="mt-3 text-sm text-muted-foreground">{focus.audience}</p>
          <p className="mt-2 text-sm text-muted-foreground">{focus.availability}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild>
              <Link href={focus.ctaHref}>{focus.ctaLabel}</Link>
            </Button>
            <Button asChild variant="secondary">
              <a href="/updates/rss.xml">RSS feed</a>
            </Button>
          </div>
        </DitherPanel>

        <div className="flex flex-wrap gap-2">
          {categories.map((item) => (
            <Button
              key={item}
              type="button"
              size="sm"
              variant={category === item ? "default" : "secondary"}
              onClick={() => setCategory(item)}
            >
              {categoryLabels[item]}
            </Button>
          ))}
        </div>

        <div className="card-grid lg:grid-cols-2 xl:grid-cols-3">
          {filtered.map((post, index) => (
            <DitherPanel key={post.slug} pattern={postPatterns[index % postPatterns.length]} className="surface-card-soft p-5 md:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[13px] uppercase tracking-[0.16em] text-primary">
                  {formatDisplayDate(post.sortDate)} · {categoryLabels[post.category]}
                </p>
                <UpdateBadges post={post} />
              </div>
              <h2 className="card-title mt-3">
                <Link href={`/updates/${post.slug}`} className="inline-flex min-h-11 items-center">
                  {post.title}
                </Link>
              </h2>
              <p className="mt-3 text-base leading-[1.6] text-muted-foreground">{post.summary}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Button asChild variant="secondary" size="sm">
                  <Link href={`/updates/${post.slug}`}>Read update</Link>
                </Button>
                {post.ctaUrl && post.ctaUrl !== `/updates/${post.slug}` ? (
                  <Button asChild variant="ghost" size="sm">
                    <Link href={post.ctaUrl}>{post.ctaLabel || updateSecondaryCtaLabel(post.ctaUrl)}</Link>
                  </Button>
                ) : null}
              </div>
            </DitherPanel>
          ))}
        </div>
      </div>
    </div>
  )
}
