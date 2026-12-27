import type { Metadata } from "next"

import SiteChrome from "@/components/SiteChrome"
import { buildRouteMetadata } from "@/lib/site-seo"

export const metadata: Metadata = buildRouteMetadata("/payment-success")

export default function PaymentSuccessLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <SiteChrome>{children}</SiteChrome>
}
