"use client"

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Mail } from "lucide-react"

import { getUpdateEmailContextAction, type UpdateEmailContext } from "@/app/admin/crm-actions"
import CampaignComposer from "@/components/admin/crm/CampaignComposer"
import CampaignDetail from "@/components/admin/crm/CampaignDetail"
import { useCampaignRunner } from "@/components/admin/crm/CampaignRunner"
import { useToast } from "@/components/admin/ToastProvider"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import type { CampaignView } from "@/lib/email/shared"
import { formatDisplayDate } from "@/lib/format"

type Target = { updateId: string; title: string; trigger: HTMLElement; pathname: string }

const EmailUpdateContext = createContext<((updateId: string, title: string, trigger: HTMLElement) => void) | null>(null)

export function EmailUpdateProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const [target, setTarget] = useState<Target | null>(null)
  const open = useCallback((updateId: string, title: string, trigger: HTMLElement) => {
    setTarget({ updateId, title, trigger, pathname })
  }, [pathname])
  const close = useCallback(() => setTarget(null), [])

  if (target && target.pathname !== pathname) setTarget(null)

  return (
    <EmailUpdateContext.Provider value={open}>
      {children}
      {target ? <EmailUpdateSheet key={target.updateId} target={target} onClose={close} /> : null}
    </EmailUpdateContext.Provider>
  )
}

export function EmailUpdateButton({
  updateId,
  title,
  active = true,
  label = "Email",
}: {
  updateId: string
  title: string
  active?: boolean
  label?: string
}) {
  const open = useContext(EmailUpdateContext)
  if (!active) {
    const reason = "Activate this post before emailing it to subscribers"
    return (
      <span title={reason} className="inline-flex">
        <Button type="button" variant="secondary" size="sm" disabled title={reason} aria-label={`${label}: ${title}. ${reason}`}>
          <Mail aria-hidden />
          {label}
        </Button>
      </span>
    )
  }
  return (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      aria-haspopup="dialog"
      aria-label={`${label}: ${title}`}
      onClick={(event) => open?.(updateId, title, event.currentTarget)}
    >
      <Mail aria-hidden />
      {label}
    </Button>
  )
}

function EmailUpdateSheet({ target, onClose }: { target: Target; onClose: () => void }) {
  const toast = useToast()
  const { runs, start } = useCampaignRunner()
  const [context, setContext] = useState<UpdateEmailContext | null>(null)
  const [failed, setFailed] = useState(false)
  const [proceed, setProceed] = useState(false)
  const [started, setStarted] = useState<CampaignView | null>(
    () =>
      Object.values(runs).find(
        (run) => run.campaign.linkedUpdateId === target.updateId && (run.running || run.elsewhere || run.campaign.status === "paused")
      )?.campaign ?? null
  )
  const dirty = useRef(false)

  useEffect(() => {
    let cancelled = false
    getUpdateEmailContextAction(target.updateId)
      .then((result) => {
        if (cancelled) return
        if (result) setContext(result)
        else setFailed(true)
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })
    return () => {
      cancelled = true
    }
  }, [target.updateId])

  const onDirtyChange = useCallback((value: boolean) => {
    dirty.current = value
  }, [])

  const requestClose = useCallback(() => {
    if (dirty.current && !window.confirm("You have unsaved changes. Close this email?")) return
    if (started) {
      const run = runs[started.id]
      if (run?.running || run?.campaign.status === "paused") {
        toast(run.running ? "Sending continues in the background." : "This campaign is paused.", {
          href: `/admin/subscribers/campaigns/${started.id}`,
          label: "View campaign",
        })
      }
    }
    onClose()
  }, [onClose, runs, started, toast])

  const onStarted = useCallback(
    (campaign: CampaignView) => {
      dirty.current = false
      start(campaign)
      setStarted(campaign)
    },
    [start]
  )

  const earlier = context?.earlier

  return (
    <Sheet open onOpenChange={(next) => (next ? undefined : requestClose())}>
      <SheetContent
        side="right"
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          if (target.trigger.isConnected) target.trigger.focus()
        }}
        className="inset-2 w-auto [&>*]:shrink-0 max-w-none overflow-y-auto rounded-[20px] bg-background p-4 motion-reduce:transition-none sm:inset-4 sm:p-6 md:left-auto md:w-[min(46rem,calc(100vw-2rem))] md:max-w-none"
      >
        <SheetHeader className="pr-10">
          <p className="section-kicker">Email subscribers</p>
          <SheetTitle className="break-words">{context?.post.title ?? target.title}</SheetTitle>
          <SheetDescription>Send this update to your confirmed subscribers.</SheetDescription>
        </SheetHeader>

        {context?.dryRun ? (
          <p role="note" className="rounded-[12px] border border-border bg-secondary px-4 py-3 text-sm font-medium text-heading">
            Dry run: Zoho not configured in this environment
          </p>
        ) : null}

        {failed ? (
          <p role="alert" className="text-sm text-destructive">
            Could not load this update. Make sure it is saved and active, then try again.
          </p>
        ) : !context ? (
          <div role="status" className="space-y-4">
            <span className="sr-only">Loading email composer</span>
            <div aria-hidden className="surface-card h-36 animate-pulse motion-reduce:animate-none" />
            <div aria-hidden className="surface-card h-80 animate-pulse motion-reduce:animate-none" />
          </div>
        ) : started ? (
          <CampaignDetail initial={started} sends={[]} html="" autoStart={false} embedded />
        ) : earlier && !proceed ? (
          <div role="alert" className="surface-card space-y-4 p-5">
            <h3 className="card-title">This update has already been emailed</h3>
            <p className="text-sm text-foreground">
              It went to {earlier.people} {earlier.people === 1 ? "person" : "people"} on {formatDisplayDate(earlier.date)} in{" "}
              <Link href={`/admin/subscribers/campaigns/${earlier.campaignId}`} className="break-words font-medium text-primary underline underline-offset-4">
                {earlier.name}
              </Link>
              .
            </p>
            <div className="flex flex-wrap gap-3">
              <Button type="button" onClick={() => setProceed(true)}>
                Continue anyway
              </Button>
              <Button type="button" variant="secondary" onClick={requestClose}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <CampaignComposer
            audience={context.audience}
            posts={[context.post]}
            dailyLimit={context.dailyLimit}
            embedded={{ post: context.post, onDirtyChange, onStarted, onCancel: requestClose }}
          />
        )}
      </SheetContent>
    </Sheet>
  )
}
