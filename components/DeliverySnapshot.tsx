import { DitherPanel } from "@/components/site/site-dither"
import { deliverySnapshotStats } from "@/lib/delivery-case-studies"

export default function DeliverySnapshot() {
  return (
    <section className="px-4 py-8 sm:px-6 lg:px-10 xl:px-12" aria-labelledby="delivery-snapshot-heading">
      <DitherPanel pattern="horizon" className="surface-card mx-auto w-full site-width rounded-[2.5rem] px-6 py-8 sm:px-8">
        <p className="section-kicker">Delivery Snapshot</p>
        <h2 id="delivery-snapshot-heading" className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-heading sm:text-4xl">
          Recent work, partner coverage, and verified field metrics
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground sm:text-base">
          Partner counts and authorized programs are current catalogue figures. Processing, cost, and fleet numbers are
          verified internal-engagement metrics, not independently audited public benchmarks.
        </p>
        <dl className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {deliverySnapshotStats.map((stat) => (
            <div key={stat.label} className="rounded-[1.5rem] border border-border bg-card/90 px-4 py-4">
              <dt className="text-sm font-medium text-heading">{stat.label}</dt>
              <dd className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-heading">{stat.value}</dd>
              <dd className="mt-2 text-xs font-medium uppercase tracking-[0.12em] text-primary">{stat.context}</dd>
            </div>
          ))}
        </dl>
      </DitherPanel>
    </section>
  )
}
