import type { Metadata } from "next"
import Link from "next/link"
import { Check } from "lucide-react"

import { DitherAccent } from "@/components/site/site-dither"
import SubscribeForm from "@/components/subscribe/SubscribeForm"
import UpdateCard from "@/components/updates/UpdateCard"
import { buildRouteMetadata } from "@/lib/site-seo"
import { getLatestUpdates } from "@/lib/updates"

export const metadata: Metadata = buildRouteMetadata("/newsletter")

const BENEFITS = [
  "Honest cost comparisons between renting cloud seats and running things in the office.",
  "Hardware notes on the servers, storage and backups that suit small teams.",
  "Lessons from real setups, including what to leave in the cloud.",
]

export default async function NewsletterPage() {
  const posts = await getLatestUpdates(3)

  return (
    <>
      <section aria-labelledby="newsletter-heading" className="page-pad relative isolate overflow-hidden border-b border-border py-10 md:py-16 lg:py-24">
        <DitherAccent pattern="horizon" intensity={0.65} className="absolute inset-0 -z-10" />
        <div className="surface-card mx-auto w-full max-w-3xl p-5 sm:p-8 lg:p-10">
          <p className="section-kicker">Newsletter</p>
          <h1 id="newsletter-heading" className="page-title mt-3 text-balance">
            Go Local updates from Arwindpianist
          </h1>
          <p className="lead-copy mb-6 mt-4">
            Practical notes on bringing servers, storage and AI back to the office: costs, hardware and what actually works. About 1–2 emails a
            month, unsubscribe anytime.
          </p>
          <SubscribeForm source="newsletter_page" />
        </div>
      </section>

      <div className="page-pad section-space">
        <div className="mx-auto w-full site-width space-y-10">
          <section aria-labelledby="benefits-heading" className="surface-card-soft mx-auto max-w-3xl p-5 sm:p-8">
            <h2 id="benefits-heading" className="card-title">
              What you&apos;ll get
            </h2>
            <ul className="mt-4 space-y-3">
              {BENEFITS.map((benefit) => (
                <li key={benefit} className="flex items-start gap-3 text-foreground">
                  <Check size={18} aria-hidden className="mt-1 shrink-0 text-primary" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm text-muted-foreground">
              Read how we handle your details in our{" "}
              <Link href="/privacy" className="text-primary underline underline-offset-2">
                privacy policy
              </Link>
              .
            </p>
          </section>

          {posts.length > 0 ? (
            <section aria-labelledby="sample-heading" className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <h2 id="sample-heading" className="section-title">
                  Latest updates
                </h2>
                <Link href="/updates" className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline underline-offset-4">
                  See all updates
                </Link>
              </div>
              <div className="grid gap-5 md:grid-cols-2 lg:gap-6 xl:grid-cols-3">
                {posts.map((post, index) => (
                  <UpdateCard key={post.slug} post={post} index={index} />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </>
  )
}
