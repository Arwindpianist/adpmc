"use client"

import { useId } from "react"
import { usePathname } from "next/navigation"

import { DitherAccent } from "@/components/site/site-dither"
import SubscribeForm, { SUBSCRIBE_COPY, SUBSCRIBE_HEADING } from "@/components/subscribe/SubscribeForm"
import { isNewsletterPath, rememberSubscribeDismissal } from "@/components/subscribe/SubscribePopup"
import { cn } from "@/lib/utils"

export default function SubscribeCard({ className, nested = false }: { className?: string; nested?: boolean }) {
  const id = useId()
  if (isNewsletterPath(usePathname())) return null
  return (
    <section
      aria-labelledby={id}
      data-subscribe-card
      className={cn(
        "overflow-hidden",
        nested ? "rounded-[16px] border border-border bg-background" : "surface-card",
        className
      )}
    >
      <DitherAccent pattern="waves" intensity={0.55} className="h-8 border-b border-border" />
      <div className={cn("p-5", !nested && "sm:p-8")}>
        <div className={cn(!nested && "max-w-2xl")}>
          <h2 id={id} className="card-title">
            {SUBSCRIBE_HEADING}
          </h2>
          <p className="mb-5 mt-2 text-base leading-relaxed text-muted-foreground">{SUBSCRIBE_COPY}</p>
          <SubscribeForm source="article_inline" onSubscribed={rememberSubscribeDismissal} />
        </div>
      </div>
    </section>
  )
}
