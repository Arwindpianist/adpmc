import { NextResponse, type NextRequest } from "next/server"

import { SUBSCRIBED_COOKIE } from "@/lib/email/shared"
import { findByUnsubscribeToken, unsubscribeSubscriber } from "@/lib/email/subscribers"

export async function POST(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token") ?? ""
  const subscriber = await findByUnsubscribeToken(token)
  if (subscriber) await unsubscribeSubscriber(subscriber.id)

  const form = await request.formData().catch(() => null)
  if (form?.get("from") === "page") {
    const response = new NextResponse(null, {
      status: 303,
      headers: { Location: `/unsubscribe?token=${encodeURIComponent(token)}` },
    })
    response.cookies.delete(SUBSCRIBED_COOKIE)
    return response
  }
  return new NextResponse(subscriber ? "Unsubscribed" : "Invalid link", { status: subscriber ? 200 : 404 })
}

export function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token") ?? ""
  return new NextResponse(null, { status: 303, headers: { Location: `/unsubscribe?token=${encodeURIComponent(token)}` } })
}
