import { DitherPanel } from "@/components/site/site-dither"
import { deliverySnapshotStats } from "@/lib/delivery-case-studies"

export default function DeliverySnapshot() {
  return (
    <section className="page-pad py-8" aria-labelledby="delivery-snapshot-heading">
      <DitherPanel pattern="horizon" className="surface-card mx-auto w-full site-width px-5 py-6 md:px-6 md:py-8">
        <p className="section-kicker">Delivery Snapshot</p>
        <h2 id="delivery-snapshot-heading" className="section-title mt-3">
          Recent work, partner coverage, and verified field metrics
        </h2>
        <dl className="mt-6 grid grid-cols-2 gap-3 md:mt-8 md:gap-4 xl:grid-cols-5 xl:gap-6">
          {deliverySnapshotStats.map((stat) => (
            <div key={stat.label} className="rounded-[20px] border border-border bg-card/90 px-3 py-3 md:px-4 md:py-4">
              <dd className="text-[36px] font-bold leading-none tracking-[-0.04em] text-heading">{stat.value}</dd>
              <dt className="mt-2 text-sm font-medium text-heading">{stat.label}</dt>
              <dd className="mt-1 text-[13px] font-medium uppercase tracking-[0.12em] text-primary">{stat.context}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-[13px] leading-6 text-muted-foreground">
          Catalogue counts are current. Processing, cost, and fleet figures are internal-engagement metrics, not public
          benchmarks.
        </p>
      </DitherPanel>
    </section>
  )
}
