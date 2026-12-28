"use client"

import { useEffect, useMemo, useRef, useState, useTransition, type FormEvent } from "react"
import Link from "next/link"

import { saveUpdateAction, type ActionState } from "@/app/admin/actions"
import { EmailUpdateButton } from "@/components/admin/crm/EmailUpdateSheet"
import StatusSwitch from "@/components/admin/StatusSwitch"
import { useToast } from "@/components/admin/ToastProvider"
import { useUnsavedChangesGuard } from "@/components/admin/useUnsavedChangesGuard"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import ArticleBody from "@/components/updates/ArticleBody"
import { toMytInputValue } from "@/lib/format"
import { renderArticle } from "@/lib/markdown"
import { slugifyTitle } from "@/lib/update-slug"
import type { UpdatePost } from "@/lib/updates"

const initialState: ActionState = { ok: false, message: "" }

function insertAround(textarea: HTMLTextAreaElement, before: string, after = "", placeholder = "") {
  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const selected = textarea.value.slice(start, end) || placeholder
  const next = `${textarea.value.slice(0, start)}${before}${selected}${after}${textarea.value.slice(end)}`
  return { next, cursor: start + before.length + selected.length + after.length }
}

export default function UpdateEditor({ post, defaultPublishedAt }: { post?: UpdatePost; defaultPublishedAt?: string }) {
  const toast = useToast()
  const formRef = useRef<HTMLFormElement>(null)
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
  const [publishedAt, setPublishedAt] = useState(() => toMytInputValue(post?.publishedAt ?? defaultPublishedAt ?? new Date()))
  const [markAsUpdated, setMarkAsUpdated] = useState(Boolean(post))
  const [preview, setPreview] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [saved, setSaved] = useState(post ? { status: post.status, title: post.title } : null)
  const setGuardBypass = useUnsavedChangesGuard(dirty, formRef)

  const previewArticle = useMemo(() => renderArticle(body), [body])
  const wordCount = useMemo(() => body.trim().split(/\s+/).filter(Boolean).length, [body])
  const needsHeadings = wordCount >= 400 && previewArticle.headings.length === 0
  const fieldErrors = state.fieldErrors ?? {}

  useEffect(() => {
    if (state.ok && state.message) toast(state.message)
  }, [state, toast])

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
      ref={formRef}
      className="space-y-6 pb-28"
      onChange={markDirty}
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const form = event.currentTarget
        const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null
        const formData = new FormData(form)
        if (submitter?.name) formData.set(submitter.name, submitter.value)
        if (publishedAt) formData.set("publishedAt", `${publishedAt}:00+08:00`)
        const redirects = !post || formData.get("intent") === "view"
        if (redirects) setGuardBypass(true)
        startTransition(async () => {
          try {
            const result = await saveUpdateAction(initialState, formData)
            if (result) {
              setGuardBypass(false)
              setState(result)
              if (result.ok) {
                setDirty(false)
                setSaved({ status: formData.get("status") === "active" ? "active" : "inactive", title: String(formData.get("title") ?? "") })
                if (result.publishedAt) setPublishedAt(toMytInputValue(result.publishedAt))
                setMarkAsUpdated(true)
              }
            }
          } catch (error) {
            const digest = (error as { digest?: unknown } | null)?.digest
            if (!(typeof digest === "string" && digest.startsWith("NEXT_REDIRECT"))) setGuardBypass(false)
            throw error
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

      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <p className="section-kicker">{post ? "Edit update" : "New update"}</p>
          <h1 className="section-title mt-2 break-words">{post ? post.title : "Create an update"}</h1>
        </div>
        {post && saved?.status === "active" ? (
          <div className="flex shrink-0 flex-col items-start gap-1.5 md:items-end">
            <EmailUpdateButton updateId={post.id} title={saved.title} label="Email subscribers" />
            {dirty ? <p className="text-xs text-muted-foreground">Uses the last saved version.</p> : null}
          </div>
        ) : null}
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
            onChange={(event) => {
              setTitle(event.target.value)
              if (!slugTouched) setSlug(slugifyTitle(event.target.value))
            }}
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
              aria-describedby="body-help"
            />
            {fieldErrors.body?.[0] ? <p className="mt-2 text-sm text-destructive">{fieldErrors.body[0]}</p> : null}
            <div id="body-help" className="mt-3 space-y-1.5 text-sm leading-relaxed text-muted-foreground">
              <p>
                <code className="text-heading">## Heading</code> lines build the table of contents.
              </p>
              <p>
                Start a quote with <code className="text-heading">&gt; [!NOTE]</code>,{" "}
                <code className="text-heading">&gt; [!TIP]</code> or <code className="text-heading">&gt; [!QUOTE]</code>{" "}
                for a callout.
              </p>
              <p>
                End with <code className="text-heading">Warm regards,</code> followed by{" "}
                <code className="text-heading">**Your Name**</code> and an optional role line for an author card.
              </p>
            </div>
            <p aria-live="polite" className={needsHeadings ? "mt-3 rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-heading" : ""}>
              {needsHeadings
                ? "This post is getting long. Adding a few ## headings would give readers a table of contents."
                : ""}
            </p>
          </div>
          <div className={!preview ? "hidden min-w-0 xl:block" : "min-w-0"}>
            <p className="mb-2 text-sm font-medium text-heading">Preview</p>
            <div className="min-h-[28rem] rounded-[12px] border border-border bg-card p-4">
              <ArticleBody html={previewArticle.html} signOff={previewArticle.signOff} />
            </div>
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
        <StatusSwitch
          checked={status === "active"}
          onChange={(checked) => {
            setStatus(checked ? "active" : "inactive")
            markDirty()
          }}
        />
        <div>
          <label htmlFor="publishedAt" className="mb-2 block text-sm font-medium text-heading">
            Publish date (MYT)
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
          <div>
            <label htmlFor="markAsUpdated" className="inline-flex min-h-11 items-center gap-3 text-sm font-medium text-heading">
              <input
                id="markAsUpdated"
                type="checkbox"
                name="markAsUpdated"
                className="h-4 w-4 accent-primary"
                checked={markAsUpdated}
                aria-describedby="mark-as-updated-hint"
                onChange={(event) => setMarkAsUpdated(event.target.checked)}
              />
              Mark as updated
            </label>
            <p id="mark-as-updated-hint" className="text-sm text-muted-foreground">
              Shows an &ldquo;Updated&rdquo; badge and moves this post to the top. Untick it to save small fixes, like
              typos, quietly.
            </p>
          </div>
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
            <Link href="/admin/updates">Cancel</Link>
          </Button>
        </div>
      </div>
    </form>
  )
}
