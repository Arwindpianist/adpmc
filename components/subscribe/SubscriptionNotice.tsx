import type { ReactNode } from "react"
import Link from "next/link"

import { DitherAccent } from "@/components/site/site-dither"

export default function SubscriptionNotice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="page-pad section-space">
      <div className="surface-card mx-auto max-w-xl overflow-hidden">
        <DitherAccent pattern="horizon" intensity={0.6} className="h-16 border-b border-border" />
        <div className="space-y-4 bg-card p-6 sm:p-10">
          <p className="section-kicker">Email updates</p>
          <h1 className="section-title">{title}</h1>
          <div className="space-y-5 text-base leading-relaxed text-foreground">{children}</div>
          <Link href="/updates" className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline underline-offset-4">
            Browse Focus &amp; Updates
          </Link>
        </div>
      </div>
    </div>
  )
}
