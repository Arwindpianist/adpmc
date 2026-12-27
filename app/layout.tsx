import type React from "react"
import "./globals.css"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import Script from "next/script"
import { ThemeProvider } from "@/components/theme-provider"
import { buildRootMetadata, getRootJsonLdGraph } from "@/lib/site-seo"
import { THEME_INIT_SCRIPT } from "@/lib/theme"
import { VIEW_TRANSITION_GUARD_SCRIPT } from "@/lib/view-transition"

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
})

export const metadata: Metadata = buildRootMetadata()

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        {/* Canonical: emitted per URL from metadata.alternates.canonical (see lib/site-seo routeSeo.canonical, apex siteUrl). */}
        <link rel="alternate" type="application/rss+xml" title="Focus & Updates" href="/updates/rss.xml" />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: VIEW_TRANSITION_GUARD_SCRIPT }} />
      </head>
      <body className="bg-background text-foreground antialiased">
        <ThemeProvider>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(getRootJsonLdGraph()) }}
          />
          {/* Google tag (gtag.js) */}
          <Script
            src="https://www.googletagmanager.com/gtag/js?id=G-4FLE1RWKVX"
            strategy="afterInteractive"
          />
          <Script id="google-analytics" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-4FLE1RWKVX');
            `}
          </Script>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}

