import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import { DitherPanel } from "@/components/site/site-dither"
import { Button } from "@/components/ui/button"
import type { DitherPattern } from "@/components/ui/dither"

export default function AuditCta({
  title = "Book an audit before you treat any figure as a quote",
  body = "Send a brief, or book a paid discovery call. The MYR 100 call fee can be credited toward a full infrastructure audit.",
  pattern = "horizon",
  interactive = true,
}: {
  title?: string
  body?: string
  pattern?: DitherPattern
  interactive?: boolean
}) {
  return (
    <section className="page-pad pb-12">
      <DitherPanel
        pattern={pattern}
        interactive={interactive}
        className="surface-card mx-auto flex w-full site-width flex-col gap-6 px-5 py-8 md:px-6 lg:flex-row lg:items-end lg:justify-between"
      >
        <div className="max-w-[65ch]">
          <p className="section-kicker">Next step</p>
          <h2 className="section-title mt-3">{title}</h2>
          <p className="lead-copy mt-3">{body}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button asChild>
            <Link href="/contact?topic=go-local">
              Book an audit
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/book-call">Book a call</Link>
          </Button>
        </div>
      </DitherPanel>
    </section>
  )
}
