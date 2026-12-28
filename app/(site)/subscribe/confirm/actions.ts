"use server"

import { cookies } from "next/headers"

import { SUBSCRIBED_COOKIE } from "@/lib/email/shared"
import { confirmSubscription } from "@/lib/email/subscribers"

export async function confirmSubscriptionAction(token: string): Promise<boolean> {
  const confirmed = await confirmSubscription(String(token ?? ""))
  if (confirmed) {
    const store = await cookies()
    store.set(SUBSCRIBED_COOKIE, "1", {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    })
  }
  return confirmed
}
