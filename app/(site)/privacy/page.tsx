import Link from "next/link"

import { DitherPanel } from "@/components/site/site-dither"
import { companyEmail, companyRegistrationDisplay, companyTelephoneDisplay, siteName } from "@/lib/site-seo"

export default function PrivacyPage() {
  return (
    <div className="px-4 py-14 sm:px-6 lg:px-10 lg:py-18 xl:px-12">
      <DitherPanel
        pattern="glow"
        className="surface-card mx-auto w-full site-width space-y-6 rounded-[2.5rem] px-6 py-8 sm:px-10"
        contentClassName="space-y-6"
      >
        <p className="section-kicker">Privacy</p>
        <h1 className="text-4xl font-semibold tracking-[-0.04em] text-heading">Privacy notice</h1>
        <p className="text-base leading-8 text-muted-foreground">
          This notice explains how {siteName} ({companyRegistrationDisplay}) handles personal data when you use arwindpianist.com, send an
          enquiry, book a consultation, or pay for a scoped service. We operate from Petaling Jaya, Malaysia.
        </p>
        <section className="space-y-3">
          <h2 className="text-2xl font-semibold text-heading">Enquiry forms</h2>
          <p className="text-base leading-8 text-muted-foreground">
            The contact form collects your name, company or team, work email, phone number, selected topics, and message.
            We use that information to reply, prepare an audit conversation, and keep a record of the request. Form
            delivery may use a third-party form processor. Do not paste passwords, full identity documents, or unrelated
            customer files into the form.
          </p>
        </section>
        <section className="space-y-3">
          <h2 className="text-2xl font-semibold text-heading">Consultation bookings and payments</h2>
          <p className="text-base leading-8 text-muted-foreground">
            Booking a discovery call collects your name, email, phone number, agenda, and chosen slot. Payment for the
            call, and any later repository or project checkout, is processed by Razorpay Curlec. We receive payment status
            and booking details needed to confirm the session. Card data is handled by the payment provider, not stored
            on this website.
          </p>
        </section>
        <section className="space-y-3">
          <h2 className="text-2xl font-semibold text-heading">Analytics</h2>
          <p className="text-base leading-8 text-muted-foreground">
            The site uses Google Analytics to understand aggregate traffic, such as pages visited and general device
            information. Analytics cookies help us see whether public pages are useful. You can control cookies in your
            browser. We do not use analytics to sell personal data.
          </p>
        </section>
        <section className="space-y-3">
          <h2 className="text-2xl font-semibold text-heading">Client infrastructure confidentiality</h2>
          <p className="text-base leading-8 text-muted-foreground">
            When we audit or support an office, we may see network diagrams, file locations, vendor bills, and staff
            account lists. That operational information is treated as confidential to the engagement. Public case studies
            use published product names or anonymised sector descriptions. We do not publish client secrets, credentials,
            or internal file contents.
          </p>
        </section>
        <section className="space-y-3">
          <h2 className="text-2xl font-semibold text-heading">Malaysia PDPA rights</h2>
          <p className="text-base leading-8 text-muted-foreground">
            Under Malaysia’s Personal Data Protection Act, you may request access to personal data we hold about you,
            ask for correction, withdraw consent where processing relies on consent, or ask questions about how we use
            enquiry and booking data. Local hosting of your own office files is a separate operational choice. It does
            not, by itself, make an organisation PDPA compliant, and this notice does not replace your own PDPA duties.
          </p>
        </section>
        <section className="space-y-3">
          <h2 className="text-2xl font-semibold text-heading">Contact</h2>
          <p className="text-base leading-8 text-muted-foreground">
            Privacy questions:{" "}
            <a className="text-primary underline" href={`mailto:${companyEmail}`}>
              {companyEmail}
            </a>{" "}
            or {companyTelephoneDisplay}. You can also use the{" "}
            <Link href="/contact" className="text-primary underline">
              contact form
            </Link>
            .
          </p>
        </section>
      </DitherPanel>
    </div>
  )
}
