import type { Metadata } from "next"

import SubscribePopup from "@/components/subscribe/SubscribePopup"
import { buildRouteMetadata } from "@/lib/site-seo"

export const metadata: Metadata = buildRouteMetadata("/updates")

export default function UpdatesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <SubscribePopup />
    </>
  )
}
