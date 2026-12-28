import type { ReactNode } from "react"
import Link from "next/link"

import { DitherAccent } from "@/components/site/site-dither"
import type { DitherPattern } from "@/components/ui/dither"
import UpdateBadges, { categoryLabel } from "@/components/updates/UpdateBadges"
import { formatDisplayDate } from "@/lib/format"
import type { UpdatePost } from "@/lib/updates"

export const updateCardPatterns: DitherPattern[] = ["waves", "contour", "dunes", "ridgeline"]

export default function UpdateCard({
  post,
  index,
  headingLevel = "h3",
  action,
}: {
  post: UpdatePost
  index: number
  headingLevel?: "h2" | "h3"
  action?: ReactNode
}) {
  const Heading = headingLevel
  return (
    <div className="update-card surface-card-soft relative flex h-full flex-col overflow-hidden">
      <DitherAccent
        pattern={updateCardPatterns[index % updateCardPatterns.length]}
        intensity={0.5}
        className="h-16 shrink-0 border-b border-border"
      />
      <div className="flex flex-1 flex-col bg-card p-5 md:p-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[13px]">
          <span className="font-semibold uppercase tracking-[0.12em] text-primary">{categoryLabel(post.category)}</span>
          <time dateTime={post.sortDate} className="text-muted-foreground">
            {formatDisplayDate(post.sortDate)}
          </time>
          <UpdateBadges post={post} />
        </div>
        <Heading className="card-title mt-3 text-balance">
          <Link href={`/updates/${post.slug}`} className="update-card-link">
            {post.title}
          </Link>
        </Heading>
        <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{post.summary}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5 text-sm">
          <span aria-hidden className="font-semibold text-primary">
            Read update →
          </span>
          <span className="text-muted-foreground">{post.readingMinutes} min read</span>
        </div>
        {action ? <div className="relative z-10 mt-4">{action}</div> : null}
      </div>
    </div>
  )
}
