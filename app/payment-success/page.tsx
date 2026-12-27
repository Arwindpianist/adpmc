"use client"

import { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { CheckCircle2, Loader2 } from "lucide-react"

import { DitherPanel } from "@/components/site/site-dither"
import { Button } from "@/components/ui/button"
import { markProjectAccessPaidFromRedirect } from "@/lib/payment"

function PaymentSuccessContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const status = searchParams.get("status")
  const [view, setView] = useState<"loading" | "success" | "missing" | "error">("loading")

  useEffect(() => {
    if (status === "success") {
      markProjectAccessPaidFromRedirect()
      setView("success")
      const timer = window.setTimeout(() => {
        router.push("/projects")
      }, 2500)
      return () => window.clearTimeout(timer)
    }

    if (status === "failed" || status === "error") {
      setView("error")
      return
    }

    setView("missing")
  }, [router, status])

  return (
    <div className="page-pad flex min-h-[60vh] items-center justify-center py-16">
      <DitherPanel pattern="glow" className="surface-card w-full max-w-xl p-8 text-center md:p-10">
        {view === "loading" ? (
          <>
            <Loader2 className="mx-auto h-14 w-14 animate-spin text-primary" />
            <h1 className="mt-6 text-3xl font-semibold tracking-[-0.04em] text-heading">Verifying payment</h1>
            <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
              Please wait while we confirm access to the repository catalog.
            </p>
          </>
        ) : null}

        {view === "success" ? (
          <>
            <CheckCircle2 className="mx-auto h-14 w-14 text-primary" />
            <h1 className="mt-6 text-3xl font-semibold tracking-[-0.04em] text-heading">Access unlocked</h1>
            <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
              Payment was verified successfully. You will be redirected to the projects page shortly.
            </p>
            <Button asChild className="mt-8">
              <Link href="/projects">Go to projects now</Link>
            </Button>
          </>
        ) : null}

        {view === "missing" ? (
          <>
            <h1 className="text-3xl font-semibold tracking-[-0.04em] text-heading">No payment details to show</h1>
            <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
              This page opens after a completed checkout. If you were expecting a confirmation, contact us or return home.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Button asChild>
                <Link href="/contact">Contact</Link>
              </Button>
              <Button asChild variant="secondary">
                <Link href="/">Home</Link>
              </Button>
            </div>
          </>
        ) : null}

        {view === "error" ? (
          <>
            <h1 className="text-3xl font-semibold tracking-[-0.04em] text-heading">Payment could not be confirmed</h1>
            <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
              If you have already paid, contact us and we will verify it manually.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Button asChild>
                <Link href="/contact">Contact</Link>
              </Button>
              <Button asChild variant="secondary">
                <Link href="/projects">Back to projects</Link>
              </Button>
            </div>
          </>
        ) : null}
      </DitherPanel>
    </div>
  )
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="page-pad flex min-h-[60vh] items-center justify-center py-16">
          <DitherPanel pattern="clouds" className="surface-card w-full max-w-xl p-8 text-center md:p-10">
            <Loader2 className="mx-auto h-14 w-14 animate-spin text-primary" />
            <h1 className="mt-6 text-3xl font-semibold tracking-[-0.04em] text-heading">Loading</h1>
            <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">Preparing verification details...</p>
          </DitherPanel>
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  )
}
