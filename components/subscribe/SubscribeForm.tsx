"use client"

import { useId, useState, useTransition, type FormEvent } from "react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { sanitizeRef, type SubscribeState } from "@/lib/email/shared"
import { cn } from "@/lib/utils"

export const SUBSCRIBE_HEADING = "Get Go Local updates in your inbox"
export const SUBSCRIBE_COPY = "Practical notes on local servers, storage and private AI. About once a month, no spam."

export default function SubscribeForm({
  source,
  compact = false,
  onSubscribed,
}: {
  source: "updates_popup" | "article_inline" | "newsletter_page"
  compact?: boolean
  onSubscribed?: () => void
}) {
  const id = useId()
  const [state, setState] = useState<SubscribeState | null>(null)
  const [pending, startTransition] = useTransition()

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    formData.set("source", source)
    if (source === "newsletter_page") {
      const ref = sanitizeRef(new URLSearchParams(window.location.search).get("ref"))
      if (ref) formData.set("ref", ref)
    }
    startTransition(async () => {
      try {
        const response = await fetch("/api/subscribe", { method: "POST", body: formData })
        const result = (await response.json()) as SubscribeState
        setState(result)
        if (result.ok) onSubscribed?.()
      } catch {
        setState({ ok: false, message: "Something went wrong. Please try again." })
      }
    })
  }

  const errorId = `${id}-error`
  const failed = state && !state.ok

  return (
    <div>
      <p role="status" className={state?.ok ? "rounded-[12px] bg-primary/10 px-4 py-3 font-medium text-heading" : "sr-only"}>
        {state?.ok ? `${state.message}.` : ""}
      </p>
      {state?.ok ? null : (
        <form onSubmit={onSubmit} className={compact ? "space-y-3" : "space-y-4"}>
          <div className={cn("grid gap-3", !compact && "sm:grid-cols-2")}>
            <div>
              <label htmlFor={`${id}-email`} className="mb-1.5 block text-sm font-medium text-heading">
                Email
              </label>
              <Input
                id={`${id}-email`}
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                aria-invalid={failed && state.field === "email" ? true : undefined}
                aria-describedby={failed && state.field === "email" ? errorId : undefined}
              />
            </div>
            <div>
              <label htmlFor={`${id}-name`} className="mb-1.5 block text-sm font-medium text-heading">
                First name <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <Input id={`${id}-name`} name="name" autoComplete="given-name" maxLength={60} />
            </div>
          </div>
          <label htmlFor={`${id}-consent`} className="flex min-h-11 cursor-pointer items-start gap-3 text-sm leading-5 text-foreground">
            <input
              id={`${id}-consent`}
              name="consent"
              type="checkbox"
              required
              className="mt-0.5 h-5 w-5 shrink-0 accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              aria-invalid={failed && state.field === "consent" ? true : undefined}
              aria-describedby={failed && state.field === "consent" ? errorId : undefined}
            />
            <span>I agree to receive email updates from Arwindpianist Multimedia &amp; Consulting. Unsubscribe anytime.</span>
          </label>
          {failed ? (
            <p id={errorId} role="alert" className="text-sm text-destructive">
              {state.message}
            </p>
          ) : null}
          <Button type="submit" disabled={pending} className={cn("w-full", !compact && "sm:w-auto")}>
            {pending ? "Subscribing…" : "Subscribe"}
          </Button>
          <p className="text-[13px] leading-5 text-muted-foreground">
            We only use your email for these updates. See our{" "}
            <Link href="/privacy" className="text-primary underline underline-offset-2">
              privacy notice
            </Link>
            .
          </p>
          <div aria-hidden className="sr-only">
            <label htmlFor={`${id}-website`}>Website</label>
            <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
          </div>
        </form>
      )}
    </div>
  )
}
