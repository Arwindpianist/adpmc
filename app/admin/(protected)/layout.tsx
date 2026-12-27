import type { ReactNode } from "react"
import { redirect } from "next/navigation"

import AdminShell from "@/components/admin/AdminShell"
import ToastProvider from "@/components/admin/ToastProvider"
import { SiteDither } from "@/components/site/site-dither"
import { getAdminSession } from "@/lib/admin-auth"

export default async function ProtectedAdminLayout({ children }: { children: ReactNode }) {
  const session = await getAdminSession()
  if (!session) redirect("/admin/login")

  return (
    <ToastProvider>
      <div className="relative min-h-screen">
        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
          <SiteDither pattern="clouds" intensity={0.18} dotSize={2} speed={0.4} fps={18} />
        </div>
        <AdminShell>{children}</AdminShell>
      </div>
    </ToastProvider>
  )
}
