"use client"

import { useId } from "react"

import { cn } from "@/lib/utils"

export default function StatusSwitch({
  checked,
  onChange,
  disabled = false,
  label,
}: {
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
  label?: string
}) {
  const id = useId()

  return (
    <label
      htmlFor={id}
      className={cn(
        "inline-flex min-h-11 cursor-pointer items-center gap-3 rounded-full px-2 text-sm font-medium text-heading",
        disabled && "cursor-wait opacity-70"
      )}
    >
      <span className="relative inline-flex shrink-0">
        <input
          id={id}
          type="checkbox"
          role="switch"
          className="peer sr-only"
          checked={checked}
          disabled={disabled}
          aria-label={label}
          onChange={(event) => onChange(event.target.checked)}
        />
        <span
          aria-hidden
          className="h-7 w-12 rounded-full border border-border bg-muted-foreground/50 transition-colors duration-150 peer-checked:border-primary peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-card"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute left-1 top-1 h-5 w-5 rounded-full bg-card shadow transition-transform duration-150 peer-checked:translate-x-5 peer-checked:bg-primary-foreground"
        />
      </span>
      <span className="min-w-[4rem]">{checked ? "Active" : "Inactive"}</span>
    </label>
  )
}
