import Link from "next/link"

import ExpandableCard, { DetailList } from "@/components/ExpandableCard"
import { DitherPanel } from "@/components/site/site-dither"
import { Button } from "@/components/ui/button"
import type { DitherPattern } from "@/components/ui/dither"
import { industries, moveSteps, officeStackLayers } from "@/lib/go-local-content"
import { inHouseProducts } from "@/lib/product-urls"

const stackPatterns: DitherPattern[] = ["contour", "clouds", "meridian", "ridgeline"]
const stepPatterns: DitherPattern[] = ["waves", "glow", "aurora", "dunes", "veil"]
const industryPatterns: DitherPattern[] = ["horizon", "planet", "eclipse", "moonrise", "sunset"]

export function OfficeStackSection() {
  return (
    <section className="px-4 py-14 sm:px-6 lg:px-10 xl:px-12">
      <div className="mx-auto w-full site-width">
        <p className="section-kicker">One office stack</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-heading sm:text-4xl">
          Local AI, private files, virtual servers, then backup you can restore
        </h2>
        <p className="mt-4 max-w-4xl text-base leading-7 text-muted-foreground">
          Four pillars, not a pile of boxes. Open a card to see which monthly bills it replaces, how staff use it, and
          the usual hardware and software.
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {officeStackLayers.map((layer, index) => (
            <ExpandableCard
              key={layer.id}
              id={`stack-${layer.id}`}
              title={layer.title}
              summary={layer.summary}
              pattern={stackPatterns[index] ?? "clouds"}
            >
              <DetailList title="Monthly cloud bills it replaces" items={layer.replaces} />
              <div>
                <h4 className="text-sm font-semibold text-heading">How staff use it day to day</h4>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">{layer.dayToDay}</p>
              </div>
              <DetailList title="Security and backup protections" items={layer.protections} />
              <DetailList title="Typical hardware and software" items={layer.stack} />
            </ExpandableCard>
          ))}
        </div>
      </div>
    </section>
  )
}

export function MoveStepsSection() {
  return (
    <section className="px-4 py-14 sm:px-6 lg:px-10 xl:px-12">
      <div className="mx-auto w-full site-width">
        <p className="section-kicker">Five-step move</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-heading sm:text-4xl">
          Email and specialist SaaS can stay in the cloud
        </h2>
        <div className="mt-8 grid gap-4 lg:grid-cols-5">
          {moveSteps.map((step, index) => (
            <DitherPanel
              key={step.title}
              pattern={stepPatterns[index] ?? "waves"}
              className="surface-card-soft rounded-[2rem] p-5"
            >
              <p className="text-sm text-muted-foreground">0{index + 1}</p>
              <h3 className="mt-3 text-lg font-semibold text-heading">{step.title}</h3>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{step.body}</p>
            </DitherPanel>
          ))}
        </div>
      </div>
    </section>
  )
}

export function IndustriesSection() {
  return (
    <section className="px-4 py-14 sm:px-6 lg:px-10 xl:px-12">
      <div className="mx-auto w-full site-width">
        <p className="section-kicker">Who this is for</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-heading sm:text-4xl">
          Clinics, practices, trainers, property offices, and engineering SMEs
        </h2>
        <p className="mt-4 max-w-4xl text-base leading-7 text-muted-foreground">
          Open a card for the monthly cost leaks in that office, a day-in-the-life local setup, and what local hosting
          does and does not mean for PDPA.
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {industries.map((item, index) => (
            <ExpandableCard
              key={item.id}
              id={item.id}
              title={item.title}
              summary={item.summary}
              pattern={industryPatterns[index] ?? "clouds"}
            >
              <DetailList title="Monthly cost leaks" items={item.costLeaks} />
              <div>
                <h4 className="text-sm font-semibold text-heading">A day in the local setup</h4>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">{item.dayInLife}</p>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-heading">PDPA and privacy</h4>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">{item.privacy}</p>
              </div>
            </ExpandableCard>
          ))}
        </div>
      </div>
    </section>
  )
}

export function EarlierPlatformsSection() {
  const items = [
    inHouseProducts.myceliumlink,
    inHouseProducts.condoclean,
    inHouseProducts.quickklinik,
    inHouseProducts.ticketos,
  ]

  return (
    <section className="px-4 py-10 sm:px-6 lg:px-10 xl:px-12">
      <div className="mx-auto w-full site-width rounded-[2rem] border border-border bg-card/70 px-6 py-6 sm:px-8">
        <p className="section-kicker">Earlier & Specialized Platforms</p>
        <h2 className="mt-3 text-2xl font-semibold text-heading">Older products, kept available without leading the site</h2>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">
          MyceliumLink, CondoClean (AssetLink), QuickKlinik, and TicketOS remain available when an office needs a
          specialist workflow tool. Current delivery focus is office IT, private AI, and the 2026 project work above.
        </p>
        <ul className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <li key={item.id} className="text-sm text-heading">
              {"displayName" in item ? item.displayName : item.name}
            </li>
          ))}
        </ul>
        <div className="mt-5">
          <Button asChild variant="secondary">
            <Link href="/platforms">See specialized platforms</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
