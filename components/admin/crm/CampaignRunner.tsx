"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"

import { getCampaignViewAction, pauseCampaignAction, processCampaignBatchAction } from "@/app/admin/crm-actions"
import type { CampaignView } from "@/lib/email/shared"

export type CampaignRun = {
  campaign: CampaignView
  running: boolean
  elsewhere: boolean
  error: string
}

type Runner = {
  runs: Record<string, CampaignRun>
  start: (campaign: CampaignView) => void
  pause: (id: string) => void
  watch: (campaign: CampaignView) => void
}

const WATCH_MS = 4000

const RunnerContext = createContext<Runner | null>(null)

export function useCampaignRunner(): Runner {
  const runner = useContext(RunnerContext)
  if (!runner) throw new Error("useCampaignRunner needs CampaignRunnerProvider")
  return runner
}

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms))

/** Drives campaign batches for the whole admin area, so sending survives closing a sheet or changing pages. */
export default function CampaignRunnerProvider({ pauseMs, children }: { pauseMs: number; children: ReactNode }) {
  const router = useRouter()
  const [runs, setRuns] = useState<Record<string, CampaignRun>>({})
  const loops = useRef(new Map<string, { stop: boolean }>())
  const watchers = useRef(new Set<string>())
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const update = useCallback((id: string, patch: Partial<CampaignRun> & { campaign?: CampaignView }) => {
    if (!mounted.current) return
    setRuns((current) => {
      const previous = current[id] ?? { running: false, elsewhere: false, error: "" }
      const campaign = patch.campaign ?? current[id]?.campaign
      if (!campaign) return current
      return { ...current, [id]: { ...previous, ...patch, campaign } }
    })
  }, [])

  const watch = useCallback(
    (campaign: CampaignView) => {
      const { id } = campaign
      if (watchers.current.has(id) || loops.current.has(id)) return
      watchers.current.add(id)
      update(id, { campaign, running: false, elsewhere: true, error: "" })
      void (async () => {
        try {
          while (mounted.current) {
            await wait(WATCH_MS)
            if (!mounted.current) return
            const next = await getCampaignViewAction(id).catch(() => undefined)
            if (next === undefined) continue
            if (!next || next.status !== "sending") {
              update(id, { campaign: next ?? undefined, elsewhere: false })
              router.refresh()
              return
            }
            update(id, { campaign: next })
          }
        } finally {
          watchers.current.delete(id)
        }
      })()
    },
    [router, update]
  )

  const start = useCallback(
    (campaign: CampaignView) => {
      const { id } = campaign
      if (loops.current.has(id) || watchers.current.has(id)) return
      const loop = { stop: false }
      loops.current.set(id, loop)
      update(id, { campaign: { ...campaign, status: "sending", pauseReason: null }, running: true, elsewhere: false, error: "" })

      void (async () => {
        let lease: string | null = null
        let latest = campaign
        try {
          while (mounted.current && !loop.stop) {
            const result = await processCampaignBatchAction(id, lease)
            if (!result) throw new Error("Campaign not found.")
            if (!mounted.current) return
            latest = result.campaign
            if (result.locked) {
              loops.current.delete(id)
              watch(result.campaign)
              return
            }
            update(id, { campaign: result.campaign })
            if (result.done) return
            lease = result.lease ?? null
            if (loop.stop) break
            await wait(pauseMs)
          }
          if (loop.stop && mounted.current) {
            await pauseCampaignAction(id)
            update(id, {
              campaign: latest.status === "sending" ? { ...latest, status: "paused", pauseReason: "interrupted" } : latest,
            })
          }
        } catch {
          update(id, {
            error: "Sending stopped unexpectedly. Resume to continue.",
            campaign: { ...latest, status: "paused", pauseReason: "interrupted" },
          })
          if (lease) await pauseCampaignAction(id).catch(() => undefined)
        } finally {
          if (loops.current.get(id) === loop) {
            loops.current.delete(id)
            update(id, { running: false })
            if (mounted.current) router.refresh()
          }
        }
      })()
    },
    [pauseMs, router, update, watch]
  )

  const pause = useCallback((id: string) => {
    const loop = loops.current.get(id)
    if (loop) loop.stop = true
  }, [])

  const value = useMemo(() => ({ runs, start, pause, watch }), [runs, start, pause, watch])
  return <RunnerContext.Provider value={value}>{children}</RunnerContext.Provider>
}
