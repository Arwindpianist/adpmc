"use client"

import { useEffect, useMemo, useRef, useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { deleteUpdateAction, toggleUpdateStatusAction } from "@/app/admin/actions"
import UpdateBadges, { categoryLabel } from "@/components/updates/UpdateBadges"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { EmailUpdateButton } from "@/components/admin/crm/EmailUpdateSheet"
import { Pill } from "@/components/admin/crm/ui"
import StatusSwitch from "@/components/admin/StatusSwitch"
import { useToast } from "@/components/admin/ToastProvider"
import type { EmailedUpdate } from "@/lib/email/shared"
import { formatDayMonth, formatDisplayDate } from "@/lib/format"
import type { UpdatePost } from "@/lib/updates"

const categories = ["all", "focus", "notes", "offerings"] as const
const statuses = ["all", "active", "inactive"] as const

export default function UpdatesAdminList({
  posts: serverPosts,
  emailed,
}: {
  posts: UpdatePost[]
  emailed: Record<string, EmailedUpdate>
}) {
  const router = useRouter()
  const toast = useToast()
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState<(typeof categories)[number]>("all")
  const [status, setStatus] = useState<(typeof statuses)[number]>("all")
  const [overrides, setOverrides] = useState<Record<string, UpdatePost["status"]>>({})
  const [togglingIds, setTogglingIds] = useState<string[]>([])
  const togglingRef = useRef(new Set<string>())
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  const posts = useMemo(
    () =>
      serverPosts.map((post) => {
        const next = overrides[post.id]
        if (!next || next === post.status) return post
        const now = new Date().toISOString()
        return {
          ...post,
          status: next,
          updatedAt: now,
          ...(next === "active" ? { publishedAt: now, isNew: true } : {}),
        }
      }),
    [overrides, serverPosts]
  )

  const [syncedPosts, setSyncedPosts] = useState(serverPosts)
  if (syncedPosts !== serverPosts) {
    setSyncedPosts(serverPosts)
    setOverrides((current) => {
      const remaining = Object.entries(current).filter(([id, next]) => {
        const server = serverPosts.find((post) => post.id === id)
        return server !== undefined && server.status !== next
      })
      return remaining.length === Object.keys(current).length ? current : Object.fromEntries(remaining)
    })
  }
  const deleteButtonRef = useRef<HTMLButtonElement | null>(null)
  const confirmButtonRef = useRef<HTMLButtonElement | null>(null)

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return posts.filter((post) => {
      if (category !== "all" && post.category !== category) return false
      if (status !== "all" && post.status !== status) return false
      if (!needle) return true
      return `${post.title} ${post.slug} ${post.summary}`.toLowerCase().includes(needle)
    })
  }, [category, posts, query, status])

  const confirmPost = posts.find((post) => post.id === confirmId)

  useEffect(() => {
    if (!confirmId) return
    confirmButtonRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setConfirmId(null)
        deleteButtonRef.current?.focus()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [confirmId])

  async function toggle(post: UpdatePost) {
    if (togglingRef.current.has(post.id)) return
    togglingRef.current.add(post.id)
    const next = post.status === "active" ? "inactive" : "active"
    setOverrides((current) => ({ ...current, [post.id]: next }))
    setTogglingIds((current) => [...current, post.id])
    try {
      const result = await toggleUpdateStatusAction(post.id, next)
      if (!result.ok) throw new Error(result.message)
      toast(result.message)
      router.refresh()
    } catch (error) {
      setOverrides(({ [post.id]: _reverted, ...rest }) => rest)
      toast(error instanceof Error && error.message ? error.message : "Could not change the status. Try again.")
    } finally {
      togglingRef.current.delete(post.id)
      setTogglingIds((current) => current.filter((id) => id !== post.id))
    }
  }

  function remove(id: string) {
    startTransition(async () => {
      const result = await deleteUpdateAction(id)
      toast(result.message)
      setConfirmId(null)
      router.refresh()
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="section-kicker">Updates</p>
          <h1 className="section-title mt-2">Manage published notes</h1>
        </div>
        <Button asChild>
          <Link href="/admin/updates/new">New update</Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label htmlFor="admin-search" className="mb-2 block text-sm font-medium text-heading">
            Search
          </label>
          <Input id="admin-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Title, slug, or summary" />
        </div>
        <div>
          <label htmlFor="admin-category" className="mb-2 block text-sm font-medium text-heading">
            Category
          </label>
          <select
            id="admin-category"
            className="flex h-12 min-h-12 w-full rounded-[12px] border border-border bg-card px-4 text-base text-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
            value={category}
            onChange={(event) => setCategory(event.target.value as (typeof categories)[number])}
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item === "all" ? "All categories" : categoryLabel(item)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="admin-status" className="mb-2 block text-sm font-medium text-heading">
            Status
          </label>
          <select
            id="admin-status"
            className="flex h-12 min-h-12 w-full rounded-[12px] border border-border bg-card px-4 text-base text-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
            value={status}
            onChange={(event) => setStatus(event.target.value as (typeof statuses)[number])}
          >
            {statuses.map((item) => (
              <option key={item} value={item}>
                {item === "all" ? "All statuses" : item === "active" ? "Active" : "Inactive"}
              </option>
            ))}
          </select>
        </div>
      </div>

      {posts.length === 0 ? (
        <div className="surface-card p-8 text-center">
          <h2 className="card-title">No updates yet</h2>
          <p className="mt-3 text-sm text-muted-foreground">Create the first update to publish it on the site.</p>
          <div className="mt-6">
            <Button asChild>
              <Link href="/admin/updates/new">New update</Link>
            </Button>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="surface-card p-8 text-center">
          <h2 className="card-title">No updates match these filters</h2>
          <p className="mt-3 text-sm text-muted-foreground">Clear the search and filters, or create a new update.</p>
        </div>
      ) : (
        <ul className="space-y-4">
          {filtered.map((post) => (
            <li key={post.id} className="surface-card p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.16em] text-primary">
                      {categoryLabel(post.category)}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-[11px] font-medium uppercase tracking-[0.16em] ${
                        post.status === "active"
                          ? "bg-emerald-700/10 text-emerald-800 dark:bg-emerald-300/10 dark:text-emerald-200"
                          : "bg-secondary text-muted-foreground"
                      }`}
                    >
                      {post.status}
                    </span>
                    <UpdateBadges post={post} />
                    {emailed[post.id] ? (
                      <Pill tone="teal">
                        Emailed {formatDayMonth(emailed[post.id].date)} · {emailed[post.id].people}{" "}
                        {emailed[post.id].people === 1 ? "person" : "people"}
                      </Pill>
                    ) : null}
                  </div>
                  <h2 className="card-title mt-3">{post.title}</h2>
                  <p className="mt-2 text-sm text-muted-foreground">Last edited {formatDisplayDate(post.updatedAt)}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button asChild variant="secondary" size="sm">
                    <Link href={`/admin/updates/${post.id}`}>Edit</Link>
                  </Button>
                  {post.status === "active" ? (
                    <Button asChild variant="ghost" size="sm">
                      <Link href={`/updates/${post.slug}`} prefetch={false}>
                        View
                      </Link>
                    </Button>
                  ) : (
                    <Button type="button" variant="ghost" size="sm" disabled title="Inactive posts are hidden from the public site">
                      Hidden
                    </Button>
                  )}
                  <EmailUpdateButton updateId={post.id} title={post.title} active={post.status === "active"} />
                  <StatusSwitch
                    checked={post.status === "active"}
                    busy={togglingIds.includes(post.id)}
                    label={`${post.status === "active" ? "Active" : "Inactive"}: ${post.title}`}
                    onChange={() => void toggle(post)}
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={(event) => {
                      deleteButtonRef.current = event.currentTarget
                      setConfirmId(post.id)
                    }}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {confirmPost ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--overlay)] p-4" role="presentation">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            className="surface-card w-full max-w-md p-6"
          >
            <h2 id="delete-title" className="card-title">
              Delete this update?
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              {confirmPost.title} will be removed from the public site, RSS, sitemap, and llms.txt.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button
                ref={confirmButtonRef}
                type="button"
                variant="destructive"
                onClick={() => remove(confirmPost.id)}
                disabled={pending}
              >
                Delete update
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setConfirmId(null)
                  deleteButtonRef.current?.focus()
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
