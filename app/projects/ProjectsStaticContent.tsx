import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import DeliveryCaseStudies from "@/components/DeliveryCaseStudies"
import DeliverySnapshot from "@/components/DeliverySnapshot"
import { EarlierPlatformsSection } from "@/components/go-local/GoLocalSections"
import { DitherPanel } from "@/components/site/site-dither"
import { Button } from "@/components/ui/button"

export default function ProjectsStaticContent() {
  return (
    <>
      <section className="px-4 py-14 sm:px-6 lg:px-10 xl:px-12 lg:py-18" aria-labelledby="projects-page-heading">
        <div className="mx-auto w-full site-width">
          <DitherPanel pattern="planet" interactive className="surface-card rounded-[2.5rem] px-6 py-8 sm:px-8 sm:py-10">
            <p className="section-kicker">Recent delivery</p>
            <h1
              id="projects-page-heading"
              className="mt-4 text-4xl font-semibold tracking-[-0.05em] text-heading sm:text-5xl lg:text-6xl"
            >
              2026 case studies, described by the work, not by a client name.
            </h1>
            <p className="mt-5 max-w-3xl text-base leading-8 text-muted-foreground sm:text-lg">
              Training portals, resilience simulation, virtualization labs, open-source systems tooling, messaging, and
              two verified field metrics. Open a card for the challenge, what we built, and the business impact.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button asChild>
                <Link href="/contact?topic=go-local">
                  Discuss a similar build
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="secondary">
                <Link href="/go-local">See Go Local</Link>
              </Button>
            </div>
          </DitherPanel>
        </div>
      </section>

      <DeliverySnapshot />
      <DeliveryCaseStudies
        heading="Recent Delivery & Project Metrics"
        intro="Client names are withheld under confidentiality; engagements are described by industry. Verified figures stay attached to the LiDAR pipeline and fleet telemetry engagements, with the original internal-engagement caveats."
      />
      <EarlierPlatformsSection />
    </>
  )
}
