"use client"

import { useState, useTransition, type FormEvent } from "react"

import { loginAction, type ActionState } from "@/app/admin/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export default function LoginForm() {
  const [state, setState] = useState<ActionState>({ ok: false, message: "" })
  const [pending, startTransition] = useTransition()

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    startTransition(async () => {
      const result = await loginAction({ ok: false, message: "" }, formData)
      if (result) setState(result)
    })
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-medium text-heading">
          Email
        </label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          aria-invalid={state.message ? true : undefined}
          aria-describedby={state.message ? "login-error" : undefined}
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-2 block text-sm font-medium text-heading">
          Password
        </label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={state.message ? true : undefined}
          aria-describedby={state.message ? "login-error" : undefined}
        />
      </div>
      {state.message ? (
        <p id="login-error" className="text-sm text-destructive" role="alert">
          {state.message}
        </p>
      ) : null}
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  )
}
