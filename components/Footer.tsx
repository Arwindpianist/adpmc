import Link from "next/link"
import { Instagram, Linkedin } from "lucide-react"

import { DitherPanel } from "@/components/site/site-dither"
import {
  companyEmail,
  companyRegistrationDisplay,
  companyTelephoneDisplay,
  siteName,
} from "@/lib/site-seo"

const primaryLinks = [
  { href: "/go-local", label: "Go Local" },
  { href: "/updates", label: "Focus & Updates" },
  { href: "/platforms", label: "Business Apps" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/book-call", label: "Book a call" },
  { href: "/privacy", label: "Privacy" },
  { href: "/updates/rss.xml", label: "RSS" },
] as const

const secondaryLinks = [
  { href: "/services", label: "Services" },
  { href: "/ai", label: "Private AI" },
  { href: "/msp", label: "MSP & procurement" },
  { href: "/projects", label: "Projects" },
  { href: "/networking", label: "Networking" },
  { href: "/security", label: "Security" },
  { href: "/creative", label: "Creative" },
  { href: "/partners", label: "Partners" },
] as const

const footerLinkClass =
  "text-foreground transition hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 rounded-sm"

export default function Footer() {
  return (
    <footer className="px-4 pb-8 pt-10 sm:px-6 lg:px-10 xl:px-12">
      <DitherPanel
        pattern="veil"
        className="surface-card mx-auto grid w-full site-width gap-8 rounded-[2rem] px-6 py-8 sm:px-8 lg:grid-cols-[1.2fr_0.8fr_0.8fr]"
      >
        <section className="space-y-4">
          <p className="section-kicker">Office IT</p>
          <div className="space-y-3">
            <h2 className="text-xl font-semibold text-heading">{siteName}</h2>
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
              Private AI and IT for Malaysian SME offices in Petaling Jaya. We help bring suitable files, backups, and
              optional private AI back on site. Email and specialist SaaS can stay in the cloud. Calculator and package
              figures are illustrative estimates. DevSweep remains available as our open-source disk-reclaim tool.
            </p>
          </div>
          <p className="text-sm text-muted-foreground">Registration: {companyRegistrationDisplay}</p>
          <Link href="https://devsweep.arwindpianist.com/" className={`inline-flex min-h-11 items-center text-sm font-medium ${footerLinkClass}`}>
            DevSweep
          </Link>
        </section>

        <section className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Explore</h3>
          <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">Main</p>
              <ul className="grid gap-0.5 text-sm leading-snug">
                {primaryLinks.map((link) => (
                  <li key={link.href}>
                    {link.href.endsWith(".xml") ? (
                      <a href={link.href} className={footerLinkClass}>
                        {link.label}
                      </a>
                    ) : (
                      <Link href={link.href} className={footerLinkClass}>
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">Also available</p>
              <ul className="grid gap-0.5 text-sm leading-snug">
                {secondaryLinks.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className={footerLinkClass}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Connect</h3>
          <div className="space-y-1 text-sm">
            <a href={`mailto:${companyEmail}`} className={`block py-0.5 ${footerLinkClass}`}>
              {companyEmail}
            </a>
            <a href="tel:+601114815030" className={`block py-0.5 ${footerLinkClass}`}>
              {companyTelephoneDisplay}
            </a>
          </div>
          <div className="flex gap-3">
            <a
              href="https://www.instagram.com/adpmnc/"
              aria-label="Instagram"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-primary transition hover:border-primary/40"
            >
              <Instagram size={18} aria-hidden="true" />
            </a>
            <a
              href="https://www.linkedin.com/company/arwindpianist-multimedia-consulting/"
              aria-label="LinkedIn"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-primary transition hover:border-primary/40"
            >
              <Linkedin size={18} aria-hidden="true" />
            </a>
          </div>
        </section>

        <div className="col-span-full border-t border-border pt-6 text-sm text-muted-foreground">
          <p>
            &copy; {new Date().getFullYear()} {siteName}. Private AI and IT for your office.
          </p>
        </div>
      </DitherPanel>
    </footer>
  )
}
