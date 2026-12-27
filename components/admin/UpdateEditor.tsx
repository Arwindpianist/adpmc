"use client"

import { useEffect, useMemo, useState, useTransition, type FormEvent } from "react"
import Link from "next/link"

import { saveUpdateAction, type ActionState } from "@/app/admin/actions"
import { useToast } from "@/components/admin/ToastProvider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { markdownToSafeHtml } from "@/lib/markdown"
import { slugifyTitle } from "@/lib/update-slug"
import type { UpdatePost } from "@/lib/updates"

const initialState: ActionState = { ok: false, message: "" }

function toDatetimeLocal(iso?: string) {
  const date = iso ? new Date(iso) : new Date()
  const pad = (value: number) => String(value).padStart(2, "0")
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function insertAround(textarea: HTMLTextAreaElement, before: string, after = "", placeholder = "") {
  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const selected = textarea.value.slice(start, end) || placeholder
  const next = `${textarea.value.slice(0, start)}${before}${selected}${after}${textarea.value.slice(end)}`
  return { next, cursor: start + before.length + selected.length + after.length }
}

export default function UpdateEditor({ post }: { post?: UpdatePost }) {
  const toast = useToast()
  const [state, setState] = useState<ActionState>(initialState)
  const [pending, startTransition] = useTransition()
  const [title, setTitle] = useState(post?.title ?? "")
  const [slug, setSlug] = useState(post?.slug ?? "")
  const [slugTouched, setSlugTouched] = useState(Boolean(post))
  const [category, setCategory] = useState<UpdatePost["category"]>(post?.category ?? "notes")
  const [summary, setSummary] = useState(post?.summary ?? "")
  const [body, setBody] = useState(post?.body ?? "")
  const [keyPoints, setKeyPoints] = useState<string[]>(post?.keyPoints?.length ? post.keyPoints : [""])
  const [ctaLabel, setCtaLabel] = useState(post?.ctaLabel ?? "")
  const [ctaUrl, setCtaUrl] = useState(post?.ctaUrl ?? "")
  const [coverImageUrl, setCoverImageUrl] = useState(post?.coverImageUrl ?? "")
  const [status, setStatus] = useState<UpdatePost["status"]>(post?.status ?? "inactive")
  const [publishedAt, setPublishedAt] = useState(toDatetimeLocal(post?.publishedAt))
  const [markAsUpdated, setMarkAsUpdated] = useState(false)
  const [preview, setPreview] = useState(false)
  const [dirty, setDirty] = useState(false)

  const previewHtml = useMemo(() => markdownToSafeHtml(body), [body])
  const fieldErrors = state.fieldErrors ?? {}

  useEffect(() => {
    if (!slugTouched) setSlug(slugifyTitle(title))
  }, [slugTouched, title])

  useEffect(() => {
    if (state.ok && state.message) toast(state.message)
  }, [state, toast])

  useEffect(() => {
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!dirty) return
      event.preventDefault()
      event.returnValue = ""
    }
    window.addEventListener("beforeunload", onBeforeUnload)
    return () => window.removeEventListener("beforeunload", onBeforeUnload)
  }, [dirty])

  function markDirty() {
    setDirty(true)
  }

  function applyToolbar(before: string, after = "", placeholder = "") {
    const textarea = document.getElementById("body") as HTMLTextAreaElement | null
    if (!textarea) return
    const { next, cursor } = insertAround(textarea, before, after, placeholder)
    setBody(next)
    markDirty()
    requestAnimationFrame(() => {
      textarea.focus()
      textarea.setSelectionRange(cursor, cursor)
    })
  }

  function movePoint(index: number, direction: -1 | 1) {
    const next = [...keyPoints]
    const target = index + direction
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    setKeyPoints(next)
    markDirty()
  }

  return (
    <form
      className="space-y-6 pb-28"
      onChange={markDirty}
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const form = event.currentTarget
        const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null
        const formData = new FormData(form)
        if (submitter?.name) formData.set(submitter.name, submitter.value)
        startTransition(async () => {
          const result = await saveUpdateAction(initialState, formData)
          if (result) {
            setState(result)
            if (result.ok) setDirty(false)
          }
        })
      }}
    >
      {post ? <input type="hidden" name="id" value={post.id} /> : null}
      <input type="hidden" name="category" value={category} />
      <input type="hidden" name="status" value={status} />
      <input type="hidden" name="body" value={body} />
      {keyPoints.filter((point) => point.trim()).map((point, index) => (
        <input key={`hidden-point-${index}`} type="hidden" name="keyPoints" value={point} />
      ))}

      <div>
        <p className="section-kicker">{post ? "Edit update" : "New update"}</p>
        <h1 className="section-title mt-2">{post ? post.title : "Create an update"}</h1>
      </div>

      {state.message && !state.ok ? (
        <p className="text-sm text-destructive" role="alert">
          {state.message}
        </p>
      ) : null}

      <section className="surface-card space-y-5 p-5 md:p-6" aria-labelledby="basics-heading">
        <h2 id="basics-heading" className="card-title">
          Basics
        </h2>
        <div>
          <label htmlFor="title" className="mb-2 block text-sm font-medium text-heading">
            Title
          </label>
          <Input
            id="title"
            name="title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
            aria-invalid={Boolean(fieldErrors.title?.[0])}
            aria-describedby={fieldErrors.title?.[0] ? "title-error" : undefined}
          />
          {fieldErrors.title?.[0] ? (
            <p id="title-error" className="mt-2 text-sm text-destructive">
              {fieldErrors.title[0]}
            </p>
          ) : null}
        </div>
        <div>
          <label htmlFor="slug" className="mb-2 block text-sm font-medium text-heading">
            Slug
          </label>
          <Input
            id="slug"
            name="slug"
            value={slug}
            onChange={(event) => {
              setSlugTouched(true)
              setSlug(event.target.value)
            }}
            required
            aria-invalid={Boolean(fieldErrors.slug?.[0])}
            aria-describedby={fieldErrors.slug?.[0] ? "slug-error slug-preview" : "slug-preview"}
          />
          <p id="slug-preview" className="mt-2 text-sm text-muted-foreground">
            Live URL: /updates/{slug || "your-slug"}
          </p>
          {fieldErrors.slug?.[0] ? (
            <p id="slug-error" className="mt-2 text-sm text-destructive">
              {fieldErrors.slug[0]}
            </p>
          ) : null}
        </div>
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-heading">Category</legend>
          <div
            className="flex flex-wrap gap-2"
            role="radiogroup"
            aria-label="Category"
            onKeyDown={(event) => {
              const order = ["focus", "notes", "offerings"] as const
              const index = order.indexOf(category)
              const move = (nextIndex: number) => {
                const next = order[nextIndex]
                setCategory(next)
                markDirty()
                const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]')
                buttons[nextIndex]?.focus()
              }
              if (event.key === "ArrowRight" || event.key === "ArrowDown") {
                event.preventDefault()
                move((index + 1) % order.length)
              }
              if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
                event.preventDefault()
                move((index - 1 + order.length) % order.length)
              }
            }}
          >
            {(["focus", "notes", "offerings"] as const).map((item) => (
              <button
                key={item}
                type="button"
                role="radio"
                aria-checked={category === item}
                tabIndex={category === item ? 0 : -1}
                className={`min-h-11 rounded-full border px-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  category === item ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-heading"
                }`}
                onClick={() => {
                  setCategory(item)
                  markDirty()
                }}
              >
                {item === "focus" ? "Focus" : item === "notes" ? "Notes" : "Offerings"}
              </button>
            ))}
          </div>
        </fieldset>
        <div>
          <label htmlFor="summary" className="mb-2 block text-sm font-medium text-heading">
            Summary
          </label>
          <Textarea
            id="summary"
            name="summary"
            value={summary}
            onChange={(event) => setSummary(event.target.value)}
            maxLength={240}
            aria-invalid={Boolean(fieldErrors.summary?.[0])}
            aria-describedby={fieldErrors.summary?.[0] ? "summary-count summary-error" : "summary-count"}
          />
          <p id="summary-count" className="mt-2 text-sm text-muted-foreground">
            {summary.length}/240
          </p>
          {fieldErrors.summary?.[0] ? (
            <p id="summary-error" className="mt-2 text-sm text-destructive">
              {fieldErrors.summary[0]}
            </p>
          ) : null}
        </div>
      </section>

      <section className="surface-card space-y-5 p-5 md:p-6" aria-labelledby="content-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="content-heading" className="card-title">
            Content
          </h2>
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              variant={preview ? "secondary" : "default"}
              aria-pressed={!preview}
              onClick={() => setPreview(false)}
            >
              Write
            </Button>
            <Button
              type="button"
              size="sm"
              variant={preview ? "default" : "secondary"}
              aria-pressed={preview}
              onClick={() => setPreview(true)}
            >
              Preview
            </Button>
          </div>
        </div>
        <div className="flex flex-wrap gap-2" role="toolbar" aria-label="Markdown toolbar">
          <Button type="button" size="sm" variant="secondary" onClick={() => applyToolbar("\n## ", "", "Heading")}>
            H2
          </Button>
          <Button type="button" size="sm" variant="secondary" onClick={() => applyToolbar("\n### ", "", "Heading")}>
            H3
          </Button>
          <Button type="button" size="sm" variant="secondary" onClick={() => applyToolbar("**", "**", "bold")}>
            Bold
          </Button>
          <Button type="button" size="sm" variant="secondary" onClick={() => applyToolbar("*", "*", "italic")}>
            Italic
          </Button>
          <Button type="button" size="sm" variant="secondary" onClick={() => applyToolbar("\n- ", "", "Item")}>
            Bullet list
          </Button>
          <Button type="button" size="sm" variant="secondary" onClick={() => applyToolbar("\n1. ", "", "Item")}>
            Numbered list
          </Button>
          <Button type="button" size="sm" variant="secondary" onClick={() => applyToolbar("[", "](https://)", "link text")}>
            Link
          </Button>
          <Button type="button" size="sm" variant="secondary" onClick={() => applyToolbar("\n> ", "", "Callout")}>
            Callout
          </Button>
          <Button type="button" size="sm" variant="secondary" onClick={() => applyToolbar("`", "`", "code")}>
            Code
          </Button>
        </div>
        <div className="grid gap-4 xl:grid-cols-2">
          <div className={preview ? "hidden xl:block" : ""}>
            <label htmlFor="body" className="mb-2 block text-sm font-medium text-heading">
              Markdown body
            </label>
            <Textarea
              id="body"
              value={body}
              onChange={(event) => setBody(event.target.value)}
              className="min-h-[28rem] font-mono text-sm"
            />
            {fieldErrors.body?.[0] ? <p className="mt-2 text-sm text-destructive">{fieldErrors.body[0]}</p> : null}
          </div>
          <div className={!preview ? "hidden xl:block" : ""}>
            <p className="mb-2 text-sm font-medium text-heading">Preview</p>
            <div className="prose-office article-measure min-h-[28rem] rounded-[12px] border border-border bg-card p-4" dangerouslySetInnerHTML={{ __html: previewHtml }} />
          </div>
        </div>
        <div>
          <p className="mb-2 text-sm font-medium text-heading">Key points</p>
          <ul className="space-y-3">
            {keyPoints.map((point, index) => (
              <li key={`point-${index}`} className="flex flex-col gap-2 md:flex-row">
                <label className="sr-only" htmlFor={`key-point-${index}`}>
                  Key point {index + 1}
                </label>
                <Input
                  id={`key-point-${index}`}
                  value={point}
                  onChange={(event) => {
                    const next = [...keyPoints]
                    next[index] = event.target.value
                    setKeyPoints(next)
                  }}
                />
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    aria-label={`Move key point ${index + 1} up`}
                    onClick={() => movePoint(index, -1)}
                  >
                    Up
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    aria-label={`Move key point ${index + 1} down`}
                    onClick={() => movePoint(index, 1)}
                  >
                    Down
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    aria-label={`Remove key point ${index + 1}`}
                    onClick={() => {
                      setKeyPoints(keyPoints.filter((_, itemIndex) => itemIndex !== index))
                      markDirty()
                    }}
                  >
                    Remove
                  </Button>
                </div>
              </li>
            ))}
          </ul>
          <Button
            type="button"
            variant="secondary"
            className="mt-3"
            onClick={() => {
              setKeyPoints([...keyPoints, ""])
              markDirty()
            }}
          >
            Add key point
          </Button>
        </div>
      </section>

      <section className="surface-card space-y-5 p-5 md:p-6" aria-labelledby="cta-heading">
        <h2 id="cta-heading" className="card-title">
          Call to action
        </h2>
        <div>
          <label htmlFor="ctaLabel" className="mb-2 block text-sm font-medium text-heading">
            Label
          </label>
          <Input id="ctaLabel" name="ctaLabel" value={ctaLabel} onChange={(event) => setCtaLabel(event.target.value)} />
          {fieldErrors.ctaLabel?.[0] ? <p className="mt-2 text-sm text-destructive">{fieldErrors.ctaLabel[0]}</p> : null}
        </div>
        <div>
          <label htmlFor="ctaUrl" className="mb-2 block text-sm font-medium text-heading">
            URL
          </label>
          <Input id="ctaUrl" name="ctaUrl" value={ctaUrl} onChange={(event) => setCtaUrl(event.target.value)} />
          {fieldErrors.ctaUrl?.[0] ? <p className="mt-2 text-sm text-destructive">{fieldErrors.ctaUrl[0]}</p> : null}
        </div>
      </section>

      <section className="surface-card space-y-5 p-5 md:p-6" aria-labelledby="publishing-heading">
        <h2 id="publishing-heading" className="card-title">
          Publishing
        </h2>
        <label className="inline-flex min-h-11 items-center gap-3 text-sm font-medium text-heading">
          <input
            type="checkbox"
            role="switch"
            aria-checked={status === "active"}
            checked={status === "active"}
            onChange={(event) => {
              setStatus(event.target.checked ? "active" : "inactive")
              markDirty()
            }}
          />
          Active
        </label>
        <div>
          <label htmlFor="publishedAt" className="mb-2 block text-sm font-medium text-heading">
            Publish date
          </label>
          <Input
            id="publishedAt"
            name="publishedAt"
            type="datetime-local"
            value={publishedAt}
            onChange={(event) => setPublishedAt(event.target.value)}
            required
          />
          {fieldErrors.publishedAt?.[0] ? <p className="mt-2 text-sm text-destructive">{fieldErrors.publishedAt[0]}</p> : null}
        </div>
        {post ? (
          <label className="inline-flex min-h-11 items-center gap-3 text-sm font-medium text-heading">
            <input
              type="checkbox"
              name="markAsUpdated"
              checked={markAsUpdated}
              onChange={(event) => setMarkAsUpdated(event.target.checked)}
            />
            Mark as updated
          </label>
        ) : null}
        <div>
          <label htmlFor="coverImageUrl" className="mb-2 block text-sm font-medium text-heading">
            Cover image URL
          </label>
          <Input
            id="coverImageUrl"
            name="coverImageUrl"
            value={coverImageUrl}
            onChange={(event) => setCoverImageUrl(event.target.value)}
          />
          {fieldErrors.coverImageUrl?.[0] ? <p className="mt-2 text-sm text-destructive">{fieldErrors.coverImageUrl[0]}</p> : null}
          {coverImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={coverImageUrl} alt="Cover preview" className="mt-3 h-32 w-auto rounded-xl object-cover" />
          ) : null}
        </div>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap gap-3">
          <Button type="submit" name="intent" value="save" disabled={pending}>
            {pending ? "Saving…" : "Save"}
          </Button>
          <Button type="submit" name="intent" value="view" variant="secondary" disabled={pending}>
            Save & view
          </Button>
          <Button asChild variant="ghost">
            <Link
              href="/admin"
              onClick={(event) => {
                if (dirty && !window.confirm("You have unsaved changes. Leave this page?")) {
                  event.preventDefault()
                }
              }}
            >
              Cancel
            </Link>
          </Button>
        </div>
      </div>
    </form>
  )
}
