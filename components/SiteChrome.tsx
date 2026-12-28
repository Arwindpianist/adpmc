import type { ReactNode } from "react"

import Footer from "@/components/Footer"
import Header from "@/components/Header"
import { SiteDither } from "@/components/site/site-dither"
import SmoothScrollProvider from "@/components/SmoothScrollProvider"
import { companyEmail, companyTelephoneDisplay, companyTelephoneE164 } from "@/lib/site-seo"

export default function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <SmoothScrollProvider>
      <div className="site-shell">
        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
          <SiteDither pattern="clouds" intensity={0.22} dotSize={2} speed={0.4} fps={18} />
        </div>
        <div aria-hidden className="site-grid-overlay pointer-events-none fixed inset-0 -z-10 opacity-35" />
        <div aria-hidden className="site-dot-overlay pointer-events-none fixed inset-0 -z-10 opacity-[0.12]" />
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <Header
          contact={{ email: companyEmail, phone: companyTelephoneDisplay, phoneHref: `tel:${companyTelephoneE164}` }}
        />
        <main id="main-content" className="min-w-0 overflow-x-clip pb-6">
          {children}
        </main>
        <Footer />
      </div>
    </SmoothScrollProvider>
  )
}
