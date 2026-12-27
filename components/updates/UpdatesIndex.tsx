"use client"

import { useMemo, useState } from "react"
import Link from "next/link"

import { DitherPanel } from "@/components/site/site-dither"
import { Button } from "@/components/ui/button"
import type { DitherPattern } from "@/components/ui/dither"
import type { FocusContent } from "@/lib/focus"
import type { UpdatePost } from "@/lib/updates"

const postPatterns: DitherPattern[] = ["sunset", "aurora", "veil", "dunes", "moonrise", "clouds"]

const categories = ["all", "focus", "notes", "offerings"] as const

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
    <div className="px-4 py-14 sm:px-6 lg:px-10 xl:px-12">
      <div className="mx-auto w-full site-width space-y-8">
        <DitherPanel pattern="aurora" interactive className="surface-card rounded-[2.5rem] p-6 sm:p-8">
          <p className="section-kicker">Current focus · {focus.month}</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-[-0.04em] text-heading">{focus.headline}</h1>
          <p className="mt-4 max-w-3xl text-base leading-8 text-muted-foreground">{focus.summary}</p>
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
              {item === "all" ? "All" : item}
            </Button>
          ))}
        </div>

        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
          {filtered.map((post, index) => (
            <DitherPanel
              key={post.slug}
              pattern={postPatterns[index % postPatterns.length]}
              className="surface-card-soft rounded-[2rem] p-6"
            >
              <p className="text-xs uppercase tracking-[0.16em] text-primary">
                {post.date} · {post.category} · {post.status}
              </p>
              <h2 className="mt-3 text-2xl font-semibold text-heading">
                <Link href={`/updates/${post.slug}`}>{post.title}</Link>
              </h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{post.summary}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Button asChild variant="secondary" size="sm">
                  <Link href={`/updates/${post.slug}`}>Read update</Link>
                </Button>
                {post.cta && post.cta !== `/updates/${post.slug}` ? (
                  <Button asChild variant="ghost" size="sm">
                    <Link href={post.cta}>{updateSecondaryCtaLabel(post.cta)}</Link>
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
