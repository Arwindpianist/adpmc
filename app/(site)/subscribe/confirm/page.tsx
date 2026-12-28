import type { Metadata } from "next"

import ConfirmSubscription from "@/components/subscribe/ConfirmSubscription"
import SubscriptionNotice from "@/components/subscribe/SubscriptionNotice"
import { findByConfirmToken } from "@/lib/email/subscribers"

export const metadata: Metadata = {
  title: "Confirm your subscription",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
}

export default async function ConfirmPage({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const { token } = await searchParams
  const value = typeof token === "string" ? token : ""
  const subscriber = await findByConfirmToken(value)

  if (!subscriber) {
    return (
      <SubscriptionNotice title="This link has expired">
        <p>The confirmation link is invalid or has expired. Sign up again from Focus &amp; Updates to get a new one.</p>
      </SubscriptionNotice>
    )
  }

  if (subscriber.status === "confirmed") {
    return (
      <SubscriptionNotice title="You're subscribed">
        <p role="status">Thanks for confirming. Go Local updates will arrive in your inbox about once a month.</p>
      </SubscriptionNotice>
    )
  }

  return (
    <SubscriptionNotice title="Confirm your subscription">
      <p>One more step to start receiving Go Local updates in your inbox.</p>
      <ConfirmSubscription token={value} />
    </SubscriptionNotice>
  )
}
