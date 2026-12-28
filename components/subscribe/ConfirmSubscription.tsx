"use client"

import { useState, useTransition } from "react"

import { confirmSubscriptionAction } from "@/app/(site)/subscribe/confirm/actions"
import { Button } from "@/components/ui/button"

export default function ConfirmSubscription({ token }: { token: string }) {
  const [pending, startTransition] = useTransition()
  const [failed, setFailed] = useState(false)

  return (
    <form
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault()
        startTransition(async () => {
          try {
            setFailed(!(await confirmSubscriptionAction(token)))
          } catch {
            setFailed(true)
          }
        })
      }}
    >
      <Button type="submit" disabled={pending}>
        {pending ? "Confirming…" : "Confirm my subscription"}
      </Button>
      {failed ? (
        <p role="alert" className="text-sm text-destructive">
          We couldn't confirm this subscription. Please try again or sign up once more.
        </p>
      ) : null}
    </form>
  )
}
