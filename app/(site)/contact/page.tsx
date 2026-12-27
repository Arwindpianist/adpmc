import InquiryForm from "@/components/InquiryForm"
import { DitherPanel } from "@/components/site/site-dither"
import { SectionIntro } from "@/components/site/section-intro"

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
    <div className="px-4 py-14 sm:px-6 lg:px-10 xl:px-12 lg:py-18">
      <div className="mx-auto grid w-full site-width gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
        <div className="space-y-6 lg:sticky lg:top-32">
          <SectionIntro
            eyebrow="Contact"
            title="Start with the problem, not the proposal."
            description="Share the operating bottleneck, the product idea, or the infrastructure brief. We’ll respond with the next useful move."
          />
          <DitherPanel pattern="glow" className="surface-card-soft rounded-[2rem] p-6">
            <p className="section-kicker">Direct channels</p>
            <div className="mt-5 space-y-4">
              {contactChannels.map((channel) => (
                <div key={channel.label}>
                  <p className="text-sm text-muted-foreground">{channel.label}</p>
                  <a href={channel.href} className="mt-2 inline-block text-base font-medium text-heading transition hover:text-foreground">
                    {channel.value}
                  </a>
                </div>
              ))}
            </div>
          </DitherPanel>
          <DitherPanel pattern="waves" className="surface-card-soft rounded-[2rem] p-6">
            <p className="section-kicker">Book a call</p>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              Need a live discovery session? Reserve a paid 30-minute slot with calendar availability and Razorpay Curlec
              checkout.
            </p>
            <a
              href="/book-call"
              className="mt-4 inline-flex text-sm font-medium text-primary transition hover:text-primary"
            >
              Schedule consultation
            </a>
          </DitherPanel>
          <DitherPanel pattern="clouds" className="surface-card-soft rounded-[2rem] p-6">
            <p className="section-kicker">Typical responses</p>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              New inquiries usually receive a first response within one business day. Complex scopes may follow with a
              discovery call or a tighter written brief before proposal.
            </p>
          </DitherPanel>
        </div>

        <InquiryForm
          submitLabel="Send inquiry"
          topic={params.topic}
          estimate={params.estimate}
          selectedPackage={params.package}
        />
      </div>
    </div>
  )
}
