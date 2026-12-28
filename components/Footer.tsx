import Link from "next/link"
import { Instagram, Linkedin } from "lucide-react"

import { DitherAccent } from "@/components/site/site-dither"
import {
  companyEmail,
  companyRegistrationDisplay,
  companyTelephoneDisplay,
  siteName,
} from "@/lib/site-seo"

const primaryLinks = [
  { href: "/go-local", label: "Go Local" },
  { href: "/updates", label: "Focus & Updates" },
  { href: "/newsletter", label: "Join the newsletter" },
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
  "inline-flex min-h-11 items-center text-foreground transition hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 rounded-sm"

export default function Footer() {
  return (
    <footer className="page-pad pb-8 pt-10">
      <div className="surface-card relative mx-auto w-full site-width overflow-hidden p-2 md:p-3">
        <DitherAccent pattern="contour" intensity={0.45} className="absolute inset-0" />
        <div className="relative grid gap-8 rounded-[14px] border border-border bg-card px-5 py-8 md:px-6 lg:grid-cols-[1.2fr_0.8fr_0.8fr]">
          <section className="space-y-4">
            <p className="section-kicker">Office IT</p>
            <div className="space-y-3">
              <h2 className="card-title">{siteName}</h2>
              <p className="max-w-[65ch] text-sm leading-relaxed text-muted-foreground">
                Private AI and IT for Malaysian SME offices in Petaling Jaya. We help bring suitable files, backups, and
                optional private AI back on site. Email and specialist SaaS can stay in the cloud. Calculator and package
                figures are illustrative estimates. DevSweep remains available as our open-source disk-reclaim tool.
              </p>
            </div>
            <p className="text-sm text-muted-foreground">Registration: {companyRegistrationDisplay}</p>
            <Link href="https://devsweep.arwindpianist.com/" className={`text-sm font-medium ${footerLinkClass}`}>
              DevSweep
            </Link>
          </section>

          <section className="space-y-3">
            <h3 className="text-[13px] font-semibold uppercase tracking-[0.16em] text-primary">Explore</h3>
            <div className="grid grid-cols-2 gap-x-6 gap-y-1">
              <div>
                <p className="mb-1 text-[13px] font-medium uppercase tracking-wider text-muted-foreground">Main</p>
                <ul className="grid text-sm leading-snug">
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
                <p className="mb-1 text-[13px] font-medium uppercase tracking-wider text-muted-foreground">Also available</p>
                <ul className="grid text-sm leading-snug">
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
            <h3 className="text-[13px] font-semibold uppercase tracking-[0.16em] text-primary">Connect</h3>
            <div className="flex flex-col text-sm">
              <a
                href={`mailto:${companyEmail}`}
                className="flex min-h-11 items-center text-foreground transition hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 rounded-sm"
              >
                {companyEmail}
              </a>
              <a
                href="tel:+601114815030"
                className="flex min-h-11 items-center text-foreground transition hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 rounded-sm"
              >
                {companyTelephoneDisplay}
              </a>
            </div>
            <div className="flex gap-3">
              <a
                href="https://www.instagram.com/adpmnc/"
                aria-label="Instagram"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-border text-primary transition hover:border-primary/40"
              >
                <Instagram size={18} aria-hidden="true" />
              </a>
              <a
                href="https://www.linkedin.com/company/arwindpianist-multimedia-consulting/"
                aria-label="LinkedIn"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-border text-primary transition hover:border-primary/40"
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
        </div>
      </div>
    </footer>
  )
}
