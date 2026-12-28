import type { ArticleSignOff } from "@/lib/markdown"
import { cn } from "@/lib/utils"

function initials(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean)
  const letters = parts.length > 1 ? [parts[0], parts[parts.length - 1]] : parts
  return letters.map((part) => part.charAt(0).toUpperCase()).join("")
}

export function ArticleSignOffCard({ signOff }: { signOff: ArticleSignOff }) {
  return (
    <div className="mt-10 rounded-[16px] border border-border bg-background p-5 sm:p-6">
      <p className="text-base text-muted-foreground">{signOff.closing}</p>
      <div className="mt-4 flex items-center gap-4">
        <span
          aria-hidden
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--card)_90%,var(--primary)_10%)] text-base font-semibold text-primary"
        >
          {initials(signOff.name)}
        </span>
        <div className="min-w-0">
          <p className="text-lg font-semibold leading-snug text-heading">{signOff.name}</p>
          {signOff.role ? <p className="mt-0.5 text-sm leading-snug text-muted-foreground">{signOff.role}</p> : null}
        </div>
      </div>
    </div>
  )
}

export default function ArticleBody({
  html,
  signOff,
  className,
}: {
  html: string
  signOff: ArticleSignOff | null
  className?: string
}) {
  return (
    <div className={cn("article-measure", className)}>
      <div className="prose-office article-prose" dangerouslySetInnerHTML={{ __html: html }} />
      {signOff ? <ArticleSignOffCard signOff={signOff} /> : null}
    </div>
  )
}
