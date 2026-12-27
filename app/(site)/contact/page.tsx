import InquiryForm from "@/components/InquiryForm"
import { SectionIntro } from "@/components/site/section-intro"
import { DitherPanel } from "@/components/site/site-dither"

const contactChannels = [
  {
    label: "Email",
    value: "hello@arwindpianist.com",
    href: "mailto:hello@arwindpianist.com",
  },
  {
    label: "Phone",
    value: "+60 11-1481 5030",
    href: "tel:+601114815030",
  },
] as const

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string; estimate?: string; package?: string }>
}) {
  const params = await searchParams
  return (
    <div className="page-pad section-space">
      <div className="mx-auto grid w-full site-width gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start lg:gap-x-10">
        <div className="order-1 lg:col-start-1 lg:row-start-1">
          <SectionIntro
            headingLevel="h1"
            eyebrow="Contact"
            title="Start with the problem, not the proposal."
            description="Share the operating bottleneck, the product idea, or the infrastructure brief. We’ll respond with the next useful move."
          />
        </div>

        <div className="order-2 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <InquiryForm
            submitLabel="Send inquiry"
            topic={params.topic}
            estimate={params.estimate}
            selectedPackage={params.package}
          />
        </div>

        <div className="order-3 space-y-6 lg:col-start-1 lg:row-start-2">
          <DitherPanel pattern="glow" className="surface-card-soft p-5 md:p-6">
            <p className="section-kicker">Direct channels</p>
            <div className="mt-5 space-y-4">
              {contactChannels.map((channel) => (
                <div key={channel.label}>
                  <p className="text-sm text-muted-foreground">{channel.label}</p>
                  <a
                    href={channel.href}
                    className="mt-2 inline-flex min-h-11 items-center text-base font-medium text-heading transition hover:text-foreground"
                  >
                    {channel.value}
                  </a>
                </div>
              ))}
            </div>
          </DitherPanel>
          <DitherPanel pattern="waves" className="surface-card-soft p-5 md:p-6">
            <p className="section-kicker">Book a call</p>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              Need a live discovery session? Reserve a paid 30-minute slot with calendar availability and Razorpay Curlec
              checkout. The fee is MYR 100.
            </p>
            <a href="/book-call" className="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-primary">
              Schedule consultation
            </a>
          </DitherPanel>
          <DitherPanel pattern="clouds" className="surface-card-soft p-5 md:p-6">
            <p className="section-kicker">Typical responses</p>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              New inquiries usually receive a first response within one business day. Complex scopes may follow with a
              discovery call or a tighter written brief before proposal.
            </p>
          </DitherPanel>
        </div>
      </div>
    </div>
  )
}
