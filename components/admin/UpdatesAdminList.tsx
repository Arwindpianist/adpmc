"use client"

import { useEffect, useMemo, useRef, useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { deleteUpdateAction, toggleUpdateStatusAction } from "@/app/admin/actions"
import UpdateBadges, { categoryLabel } from "@/components/updates/UpdateBadges"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/components/admin/ToastProvider"
import { formatDisplayDate } from "@/lib/format"
import type { UpdatePost } from "@/lib/updates"

const categories = ["all", "focus", "notes", "offerings"] as const
const statuses = ["all", "active", "inactive"] as const

export default function UpdatesAdminList({ posts }: { posts: UpdatePost[] }) {
  const router = useRouter()
  const toast = useToast()
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState<(typeof categories)[number]>("all")
  const [status, setStatus] = useState<(typeof statuses)[number]>("all")
  const [pendingId, setPendingId] = useState<string | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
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

  function toggle(post: UpdatePost) {
    const next = post.status === "active" ? "inactive" : "active"
    setPendingId(post.id)
    startTransition(async () => {
      const result = await toggleUpdateStatusAction(post.id, next)
      toast(result.message)
      setPendingId(null)
      router.refresh()
    })
  }

  function remove(id: string) {
    setPendingId(id)
    startTransition(async () => {
      const result = await deleteUpdateAction(id)
      toast(result.message)
      setConfirmId(null)
      setPendingId(null)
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
                  </div>
                  <h2 className="card-title mt-3">{post.title}</h2>
                  <p className="mt-2 text-sm text-muted-foreground">Last edited {formatDisplayDate(post.updatedAt)}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button asChild variant="secondary" size="sm">
                    <Link href={`/admin/updates/${post.id}`}>Edit</Link>
                  </Button>
                  <Button asChild variant="ghost" size="sm">
                    <Link href={`/updates/${post.slug}`}>View</Link>
                  </Button>
                  <label className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-3 text-sm">
                    <input
                      type="checkbox"
                      role="switch"
                      aria-checked={post.status === "active"}
                      aria-label={`${post.title} is ${post.status}`}
                      checked={post.status === "active"}
                      disabled={pending && pendingId === post.id}
                      onChange={() => toggle(post)}
                    />
                    {post.status === "active" ? "Active" : "Inactive"}
                  </label>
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
