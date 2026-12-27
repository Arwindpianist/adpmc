import type { Metadata } from "next"

import ArticleJsonLd from "@/components/ArticleJsonLd"
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd"
import { buildRouteMetadata } from "@/lib/site-seo"

export const metadata: Metadata = buildRouteMetadata("/go-local")

export default function GoLocalLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbJsonLd page="go-local" />
      <ArticleJsonLd page="/go-local" />
      {children}
    </>
  )
}
