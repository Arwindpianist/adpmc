import type { Metadata } from "next"

import SubscriptionNotice from "@/components/subscribe/SubscriptionNotice"
import { Button } from "@/components/ui/button"
import { findByUnsubscribeToken } from "@/lib/email/subscribers"

export const metadata: Metadata = {
  title: "Unsubscribe",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
}

export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const { token } = await searchParams
  const value = typeof token === "string" ? token : ""
  const subscriber = await findByUnsubscribeToken(value)

  if (!subscriber) {
    return (
      <SubscriptionNotice title="This link isn't valid">
        <p>We couldn't find a subscription for this link. Use the unsubscribe link in a recent email from us.</p>
      </SubscriptionNotice>
    )
  }

  if (subscriber.status === "unsubscribed") {
    return (
      <SubscriptionNotice title="You've been unsubscribed">
        <p role="status">You won't receive any more email updates from us.</p>
      </SubscriptionNotice>
    )
  }

  return (
    <SubscriptionNotice title="Unsubscribe from updates">
      <p>Confirm below and we'll stop sending email updates to this address.</p>
      <form method="post" action={`/api/unsubscribe?token=${encodeURIComponent(value)}`}>
        <input type="hidden" name="from" value="page" />
        <Button type="submit">Unsubscribe</Button>
      </form>
    </SubscriptionNotice>
  )
}
