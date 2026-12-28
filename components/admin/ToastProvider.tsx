"use client"

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react"
import Link from "next/link"

type ToastLink = { href: string; label: string }
type Toast = { id: number; message: string; link?: ToastLink }

const ToastContext = createContext<(message: string, link?: ToastLink) => void>(() => undefined)

export function useToast() {
  return useContext(ToastContext)
}

export default function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const nextId = useRef(0)

  const push = useCallback((message: string, link?: ToastLink) => {
    const id = ++nextId.current
    setToasts((current) => [...current, { id, message, link }])
    window.setTimeout(
      () => {
        setToasts((current) => current.filter((toast) => toast.id !== id))
      },
      link ? 10_000 : 3200
    )
  }, [])

  const value = useMemo(() => push, [push])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2" aria-live="polite">
        {toasts.map((toast) => (
          <p key={toast.id} className="surface-card pointer-events-auto px-4 py-3 text-sm text-heading shadow-lg">
            {toast.message}
            {toast.link ? (
              <>
                {" "}
                <Link href={toast.link.href} className="font-medium text-primary underline underline-offset-4">
                  {toast.link.label}
                </Link>
              </>
            ) : null}
          </p>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
