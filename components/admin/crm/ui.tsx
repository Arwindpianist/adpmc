"use client"

import { useRef, type ReactNode } from "react"
import * as Dialog from "@radix-ui/react-dialog"
import { X } from "lucide-react"

export const selectClass =
  "flex h-12 min-h-12 w-full rounded-[12px] border border-border bg-card px-4 text-base text-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"

export const labelClass = "mb-2 block text-sm font-medium text-heading"

export const checkboxClass =
  "h-5 w-5 shrink-0 accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"

export function CrmDialog({
  open,
  onClose,
  title,
  description,
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children: ReactNode
}) {
  const returnFocus = useRef<HTMLElement | null>(null)
  return (
    <Dialog.Root open={open} onOpenChange={(next) => (next ? undefined : onClose())}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[var(--overlay)]" />
        <Dialog.Content
          {...(description ? {} : { "aria-describedby": undefined })}
          onOpenAutoFocus={() => {
            returnFocus.current = document.activeElement as HTMLElement | null
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            if (returnFocus.current?.isConnected) returnFocus.current.focus()
          }}
          className="surface-card theme-scrollbar fixed left-1/2 top-1/2 z-50 max-h-[90dvh] w-[min(34rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto p-6"
        >
          <Dialog.Title className="card-title pr-10">{title}</Dialog.Title>
          {description ? (
            <Dialog.Description className="mt-2 break-words text-sm text-muted-foreground">{description}</Dialog.Description>
          ) : null}
          <div className="mt-5">{children}</div>
          <Dialog.Close
            aria-label="Close"
            className="absolute right-3 top-3 inline-flex h-11 w-11 items-center justify-center rounded-full text-heading hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X size={18} aria-hidden />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export function Pill({ children, tone = "muted" }: { children: ReactNode; tone?: "muted" | "teal" | "green" | "red" }) {
  const tones = {
    muted: "bg-secondary text-foreground",
    teal: "bg-primary/10 text-primary",
    green: "bg-emerald-700/10 text-emerald-800 dark:bg-emerald-300/10 dark:text-emerald-200",
    red: "bg-destructive/10 text-destructive",
  }
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>
}

export function EmailPreview({ html, title = "Email preview" }: { html: string; title?: string }) {
  return <iframe title={title} srcDoc={html} sandbox="" className="h-[36rem] w-full rounded-[12px] border border-border bg-[#f6f1e8]" />
}
