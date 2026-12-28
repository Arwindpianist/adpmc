"use client"

import { useMemo, useState } from "react"
import Link from "next/link"

import { DitherAccent } from "@/components/site/site-dither"
import SubscribeCard from "@/components/subscribe/SubscribeCard"
import { Button } from "@/components/ui/button"
import UpdateCard from "@/components/updates/UpdateCard"
import type { FocusContent } from "@/lib/focus"
import type { UpdatePost } from "@/lib/updates"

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
        <div className="surface-card grid overflow-hidden lg:grid-cols-[minmax(0,7fr)_minmax(0,3fr)]">
          <DitherAccent
            pattern="aurora"
            intensity={0.6}
            className="h-12 border-b border-border lg:order-last lg:h-auto lg:border-b-0 lg:border-l"
          />
          <div className="min-w-0 bg-card p-5 md:p-8 lg:p-10">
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
                <Link href="/newsletter">Join the newsletter</Link>
              </Button>
              <Button asChild variant="secondary">
                <a href="/updates/rss.xml">RSS feed</a>
              </Button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter updates by category">
          {categories.map((item) => (
            <Button
              key={item}
              type="button"
              size="sm"
              variant={category === item ? "default" : "secondary"}
              aria-pressed={category === item}
              onClick={() => setCategory(item)}
            >
              {categoryLabels[item]}
            </Button>
          ))}
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:gap-6 xl:grid-cols-3">
          {filtered.map((post, index) => (
            <UpdateCard
              key={post.slug}
              post={post}
              index={index}
              headingLevel="h2"
              action={
                post.ctaUrl && post.ctaUrl !== `/updates/${post.slug}` ? (
                  <Button asChild variant="secondary" size="sm" className="h-auto whitespace-normal py-2 text-center">
                    <Link href={post.ctaUrl}>{post.ctaLabel || updateSecondaryCtaLabel(post.ctaUrl)}</Link>
                  </Button>
                ) : undefined
              }
            />
          ))}
        </div>
        {filtered.length === 0 ? (
          <p className="surface-card-soft p-5 text-muted-foreground">No updates in this category yet.</p>
        ) : null}
        <SubscribeCard />
      </div>
    </div>
  )
}
