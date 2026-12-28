import type { ReactNode } from "react"

import CrmNav from "@/components/admin/crm/CrmNav"
import { isDryRun } from "@/lib/email/sender"

export default function SubscribersLayout({ children }: { children: ReactNode }) {
  return (
    <div className="space-y-6">
      {isDryRun() ? (
        <p role="note" className="rounded-[12px] border border-border bg-secondary px-4 py-3 text-sm font-medium text-heading">
          Dry run: Zoho not configured in this environment
        </p>
      ) : null}
      <CrmNav />
      {children}
    </div>
  )
}
