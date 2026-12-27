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

const fields: { key: keyof CalculatorInputs; label: string; hint: string }[] = [
  { key: "staff", label: "Staff count", hint: "People who use office files or cloud seats" },
  { key: "monthlyCloud", label: "Monthly cloud / SaaS spend (MYR)", hint: "Illustrative current monthly bill" },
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

  return (
    <section id="calculator" className="scroll-mt-28 px-4 py-14 sm:px-6 lg:px-10 xl:px-12">
      <div className="mx-auto w-full site-width">
        <DitherPanel pattern="contour" className="surface-card rounded-[2.5rem] p-6 sm:p-8">
          <p className="section-kicker">Illustrative calculator</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-heading sm:text-4xl">
            Compare 3 years of cloud seats with an office stack
          </h2>
          <p className="mt-4 max-w-3xl text-base leading-7 text-muted-foreground">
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

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {fields.map((field) => (
              <label key={field.key} className="space-y-2 text-sm">
                <span className="font-medium text-heading">{field.label}</span>
                <Input
                  type="number"
                  min={0}
                  step={field.key === "shareMoved" ? 1 : 1}
                  value={inputs[field.key]}
                  onChange={(event) =>
                    setInputs((current) => ({
                      ...current,
                      [field.key]: Number(event.target.value),
                    }))
                  }
                />
                <span className="block text-xs text-muted-foreground">{field.hint}</span>
              </label>
            ))}
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <ResultCard label="3-year cloud total" value={formatMyr(result.cloud3y)} />
            <ResultCard label="3-year office total" value={formatMyr(result.office3y)} />
            <ResultCard
              label={result.overCost ? "3-year over-cost" : "3-year net savings"}
              value={formatMyr(result.overCost ? Math.abs(result.net3y) : result.net3y)}
              warn={result.overCost}
            />
            <ResultCard label="Monthly savings" value={formatMyr(result.monthlySavings)} warn={result.monthlySavings <= 0} />
            <ResultCard
              label="Payback"
              value={result.paybackMonths === null ? "No payback at these inputs" : `${result.paybackMonths.toFixed(1)} months`}
            />
            <ResultCard label="Savings per staff (3 years)" value={formatMyr(result.savingsPerStaff)} warn={result.savingsPerStaff < 0} />
          </div>

          {result.overCost ? (
            <p className="mt-4 text-sm text-red-700">
              At these inputs the office stack costs more over 3 years than staying on the current cloud bill. That can
              still be the right operational choice, but it is not a savings case.
            </p>
          ) : null}

          <p className="mt-4 text-sm text-muted-foreground">
            Illustrative estimate only. Math: cloud 3-year = monthly cloud × 36. Office monthly = remaining cloud share +
            electricity/backup + base care + per-staff care × staff. Office 3-year = one-time setup + office monthly × 36.
          </p>

          <div className="mt-6">
            <Button asChild>
              <Link href={`/contact?topic=go-local&estimate=${estimate}`}>
                Send this estimate with an audit brief
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </DitherPanel>
      </div>
    </section>
  )
}

function ResultCard({ label, value, warn = false }: { label: string; value: string; warn?: boolean }) {
  return (
    <div className="surface-card-soft rounded-[1.5rem] p-4">
      <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">{label}</p>
      <p className={`mt-2 text-xl font-semibold ${warn ? "text-red-700" : "text-heading"}`}>{value}</p>
    </div>
  )
}
