import { redirect } from "next/navigation"

import LoginForm from "@/components/admin/LoginForm"
import { DitherPanel } from "@/components/site/site-dither"
import { getAdminSession } from "@/lib/admin-auth"

export default async function AdminLoginPage() {
  const session = await getAdminSession()
  if (session) redirect("/admin")

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <a href="#admin-login" className="skip-link">
        Skip to content
      </a>
      <main id="admin-login" className="w-full max-w-md">
        <DitherPanel pattern="aurora" className="surface-card p-6 md:p-8">
          <p className="section-kicker">Admin</p>
          <h1 className="page-title mt-3 text-[2rem] md:text-[2.4rem]">Sign in</h1>
          <p className="mt-3 text-sm text-muted-foreground">Use the admin email and password to manage updates.</p>
          <div className="mt-6">
            <LoginForm />
          </div>
        </DitherPanel>
      </main>
    </div>
  )
}
