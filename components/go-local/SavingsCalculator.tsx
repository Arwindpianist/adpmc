"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import { DitherPanel } from "@/components/site/site-dither"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  calculatorPresets,
  computeSavings,
  defaultCalculatorInputs,
  formatMyr,
  type CalculatorInputs,
} from "@/lib/go-local-content"

const primaryFields: { key: keyof CalculatorInputs; label: string; hint: string }[] = [
  { key: "staff", label: "Staff count", hint: "People who use office files or cloud seats" },
  { key: "monthlyCloud", label: "Monthly cloud / SaaS spend (MYR)", hint: "Illustrative current monthly bill" },
]

const secondaryFields: { key: keyof CalculatorInputs; label: string; hint: string }[] = [
  { key: "shareMoved", label: "Share moved to office (%)", hint: "Portion of that spend you hope to retire" },
  { key: "oneTime", label: "One-time office setup (MYR)", hint: "Hardware and first install, illustrative" },
  { key: "electricityBackup", label: "Electricity and backup (MYR / month)", hint: "Power, UPS, and backup media" },
  { key: "baseCare", label: "Base care (MYR / month)", hint: "Illustrative monitoring and backup checks" },
  { key: "perStaffCare", label: "Care per staff (MYR / month)", hint: "Illustrative per-person support" },
]

export default function SavingsCalculator() {
  const [inputs, setInputs] = useState<CalculatorInputs>(defaultCalculatorInputs)
  const result = useMemo(() => computeSavings(inputs), [inputs])

  const applyPreset = (staff: 10 | 20 | 50) => {
    setInputs({ ...calculatorPresets[staff] })
  }

  const estimate = encodeURIComponent(
    `staff=${inputs.staff};cloud3y=${Math.round(result.cloud3y)};office3y=${Math.round(result.office3y)};net=${Math.round(result.net3y)}`
  )

  const netLabel = result.overCost ? "3-year over-cost" : "3-year net savings"
  const netValue = formatMyr(result.overCost ? Math.abs(result.net3y) : result.net3y)

  return (
    <section id="calculator" className="page-pad section-space scroll-mt-28">
      <div className="mx-auto w-full site-width">
        <DitherPanel pattern="contour" className="surface-card p-5 md:p-6">
          <p className="section-kicker">Illustrative calculator</p>
          <h2 className="section-title mt-3">Compare 3 years of cloud seats with an office stack</h2>
          <p className="lead-copy mt-4">
            Preset defaults are illustrative planning numbers, not quotes. Change any field to match your bills. An audit
            is required before treating a result as a proposal.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {([10, 20, 50] as const).map((staff) => (
              <Button key={staff} type="button" variant="secondary" size="sm" onClick={() => applyPreset(staff)}>
                {staff} staff
              </Button>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={() => setInputs(defaultCalculatorInputs)}>
              Reset
            </Button>
          </div>

          <div
            className={`mt-6 rounded-[20px] p-5 md:hidden ${result.overCost ? "bg-secondary" : "bg-primary text-primary-foreground"}`}
          >
            <p className={`text-[13px] font-medium uppercase tracking-[0.12em] ${result.overCost ? "text-muted-foreground" : "text-primary-foreground/80"}`}>
              {netLabel}
            </p>
            <p className="mt-2 text-3xl font-bold">{netValue}</p>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                {primaryFields.map((field) => (
                  <Field
                    key={field.key}
                    field={field}
                    value={inputs[field.key]}
                    onChange={(value) => setInputs((current) => ({ ...current, [field.key]: value }))}
                  />
                ))}
              </div>

              <details className="rounded-[20px] border border-border bg-secondary/50 p-4">
                <summary className="cursor-pointer text-sm font-semibold text-heading">Adjust assumptions</summary>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {secondaryFields.map((field) => (
                    <Field
                      key={field.key}
                      field={field}
                      value={inputs[field.key]}
                      onChange={(value) => setInputs((current) => ({ ...current, [field.key]: value }))}
                    />
                  ))}
                </div>
                <p className="mt-4 text-[13px] leading-6 text-muted-foreground">
                  Cloud 3-year = monthly cloud × 36. Office monthly = remaining cloud share + electricity/backup + base
                  care + per-staff care × staff. Office 3-year = one-time setup + office monthly × 36.
                </p>
              </details>
            </div>

            <div className="hidden space-y-4 lg:sticky lg:top-28 lg:block">
              <ResultsPanel result={result} netLabel={netLabel} netValue={netValue} estimate={estimate} />
            </div>
          </div>

          <div className="mt-6 space-y-4 lg:hidden">
            <ResultsPanel result={result} netLabel={netLabel} netValue={netValue} estimate={estimate} hideNet />
          </div>
        </DitherPanel>
      </div>
    </section>
  )
}

function Field({
  field,
  value,
  onChange,
}: {
  field: { key: keyof CalculatorInputs; label: string; hint: string }
  value: number
  onChange: (value: number) => void
}) {
  return (
    <label className="space-y-2 text-sm">
      <span className="font-medium text-heading">{field.label}</span>
      <Input type="number" min={0} step={1} value={value} onChange={(event) => onChange(Number(event.target.value))} />
      <span className="block text-[13px] text-muted-foreground">{field.hint}</span>
    </label>
  )
}

function ResultsPanel({
  result,
  netLabel,
  netValue,
  estimate,
  hideNet = false,
}: {
  result: ReturnType<typeof computeSavings>
  netLabel: string
  netValue: string
  estimate: string
  hideNet?: boolean
}) {
  return (
    <div className="space-y-4">
      {!hideNet ? (
        <div className={`rounded-[20px] p-5 ${result.overCost ? "bg-secondary" : "bg-primary text-primary-foreground"}`}>
          <p className={`text-[13px] font-medium uppercase tracking-[0.12em] ${result.overCost ? "text-muted-foreground" : "text-primary-foreground/80"}`}>
            {netLabel}
          </p>
          <p className="mt-2 text-3xl font-bold">{netValue}</p>
        </div>
      ) : null}
      <div className="card-grid">
        <ResultCard label="3-year cloud total" value={formatMyr(result.cloud3y)} />
        <ResultCard label="3-year office total" value={formatMyr(result.office3y)} />
        <ResultCard label="Monthly savings" value={formatMyr(result.monthlySavings)} warn={result.monthlySavings <= 0} />
        <ResultCard
          label="Payback"
          value={result.paybackMonths === null ? "No payback at these inputs" : `${result.paybackMonths.toFixed(1)} months`}
        />
        <ResultCard label="Savings per staff (3 years)" value={formatMyr(result.savingsPerStaff)} warn={result.savingsPerStaff < 0} />
      </div>
      {result.overCost ? (
        <p className="text-sm text-heading">
          At these inputs the office stack costs more over 3 years than staying on the current cloud bill. That can still
          be the right operational choice, but it is not a savings case.
        </p>
      ) : null}
      <p className="text-[13px] text-muted-foreground">Illustrative estimate only.</p>
      <Button asChild>
        <Link href={`/contact?topic=go-local&estimate=${estimate}`}>
          Send this estimate with an audit brief
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </Button>
    </div>
  )
}

function ResultCard({ label, value, warn = false }: { label: string; value: string; warn?: boolean }) {
  return (
    <div className="surface-card-soft p-4">
      <p className="text-[13px] uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
      <p className={`mt-2 text-xl font-semibold ${warn ? "text-heading" : "text-heading"}`}>{value}</p>
    </div>
  )
}
