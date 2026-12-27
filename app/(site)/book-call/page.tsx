import BookCallForm from "@/components/BookCallForm"
import { SectionIntro } from "@/components/site/section-intro"
import { DitherPanel } from "@/components/site/site-dither"
import TransitionLink from "@/components/TransitionLink"
import { CALL_BOOKING_AMOUNT_LABEL, CALL_BOOKING_DURATION } from "@/lib/call-booking"

export default function BookCallPage() {
  return (
    <div className="page-pad section-space">
      <div className="mx-auto grid w-full site-width gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-10">
        <div className="space-y-6 lg:sticky lg:top-32">
          <SectionIntro
            headingLevel="h1"
            eyebrow="Consultation"
            title="Book a paid discovery call."
            description="Reserve a focused working session about office IT, private AI, or a specialist service. Slots respect Malaysia time and live calendar availability."
          />
          <DitherPanel pattern="horizon" className="surface-card-soft space-y-3 p-5 text-sm leading-relaxed text-muted-foreground md:p-6">
            <p>
              <span className="font-medium text-heading">Duration:</span> {CALL_BOOKING_DURATION}
            </p>
            <p>
              <span className="font-medium text-heading">Fee:</span> {CALL_BOOKING_AMOUNT_LABEL} (paid upfront via
              Razorpay Curlec). This fee can be credited toward a full infrastructure audit.
            </p>
            <p>
              Prefer email instead? Use the{" "}
              <TransitionLink href="/contact?topic=go-local" className="text-primary hover:text-primary">
                contact form
              </TransitionLink>{" "}
              to book an audit or send a written brief.
            </p>
          </DitherPanel>
        </div>

        <BookCallForm />
      </div>
    </div>
  )
}
