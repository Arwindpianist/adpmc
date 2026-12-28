"use client"

import { useEffect, useMemo, useRef, useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { getAudienceCountsAction, saveCampaignDraftAction, sendTestCampaignAction, startCampaignAction } from "@/app/admin/crm-actions"
import { CrmDialog, EmailPreview, labelClass, selectClass } from "@/components/admin/crm/ui"
import { useToast } from "@/components/admin/ToastProvider"
import { useUnsavedChangesGuard } from "@/components/admin/useUnsavedChangesGuard"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { audienceTag, truncateAtWord, type AudienceCounts, type CampaignInput, type CampaignView } from "@/lib/email/shared"
import { readFullPostButton, renderEmail } from "@/lib/email/template"
import { formatDisplayDate, toIsoDate } from "@/lib/format"
import { siteUrl } from "@/lib/site-seo"

type PostOption = { id: string; slug: string; title: string; summary: string }

function people(count: number) {
  return `${count} ${count === 1 ? "person" : "people"}`
}

function fromUpdate(post: PostOption) {
  return {
    name: `${post.title} – ${formatDisplayDate(toIsoDate(new Date()))}`,
    subject: post.title,
    previewText: truncateAtWord(post.summary, 200),
    bodyMarkdown: `## ${post.title}\n\n${post.summary}`,
    linkedUpdateId: post.id,
  }
}

export type EmbeddedComposer = {
  post: PostOption
  onDirtyChange: (dirty: boolean) => void
  onStarted: (campaign: CampaignView) => void
  onCancel: () => void
}

export default function CampaignComposer({
  draft,
  audience: initialCounts,
  posts,
  dailyLimit,
  embedded,
}: {
  draft?: CampaignView
  audience: AudienceCounts
  posts: PostOption[]
  dailyLimit: number
  embedded?: EmbeddedComposer
}) {
  const router = useRouter()
  const toast = useToast()
  const formRef = useRef<HTMLFormElement>(null)
  const [seed] = useState(() => draft ?? (embedded ? { ...fromUpdate(embedded.post), audience: "all_confirmed" } : undefined))
  const [freshCounts, setFreshCounts] = useState<AudienceCounts | null>(null)
  const counts = freshCounts ?? initialCounts
  const [id, setId] = useState<string | null>(draft?.id ?? null)
  const [audience, setAudience] = useState(seed?.audience ?? "all_confirmed")
  const [name, setName] = useState(seed?.name ?? "")
  const [subject, setSubject] = useState(seed?.subject ?? "")
  const [previewText, setPreviewText] = useState(seed?.previewText ?? "")
  const [body, setBody] = useState(seed?.bodyMarkdown ?? "")
  const [linkedUpdateId, setLinkedUpdateId] = useState<string | null>(seed?.linkedUpdateId ?? null)
  const [preview, setPreview] = useState(Boolean(embedded))
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState("")
  const [dirty, setDirty] = useState(false)
  const [pending, startTransition] = useTransition()
  const setGuardBypass = useUnsavedChangesGuard(dirty, formRef)
  const onDirtyChange = embedded?.onDirtyChange
  useEffect(() => onDirtyChange?.(dirty), [dirty, onDirtyChange])

  const tag = audienceTag(audience)
  const recipientCount = tag ? (counts.tags.find((item) => item.tag === tag)?.count ?? 0) : counts.all
  const linked = posts.find((post) => post.id === linkedUpdateId) ?? null

  const previewHtml = useMemo(() => {
    if (!preview) return ""
    return renderEmail({
      kind: "campaign",
      assetBase: "",
      subject: subject || "Untitled email",
      previewText,
      bodyMarkdown: body || "Your email body will appear here.",
      button: linked ? readFullPostButton(linked.slug) : null,
      unsubscribeUrl: `${siteUrl}/unsubscribe`,
    }).html
  }, [body, linked, preview, previewText, subject])

  const input: CampaignInput = { id, name, subject, previewText, bodyMarkdown: body, linkedUpdateId: linked?.id ?? null, audience }

  function valid() {
    setError("")
    if (!subject.trim()) {
      setError("Add a subject.")
      document.getElementById("campaign-subject")?.focus()
      return false
    }
    if (!body.trim()) {
      setError("Write the email body.")
      setPreview(false)
      requestAnimationFrame(() => document.getElementById("campaign-body")?.focus())
      return false
    }
    return true
  }

  function act(task: () => Promise<void>) {
    startTransition(async () => {
      try {
        await task()
      } catch {
        setError("Something went wrong. Please try again.")
      }
    })
  }

  function startFromUpdate(postId: string) {
    const post = posts.find((item) => item.id === postId)
    setLinkedUpdateId(post?.id ?? null)
    if (post) {
      const filled = fromUpdate(post)
      setName(filled.name)
      setSubject(filled.subject)
      setPreviewText(filled.previewText)
      setBody(filled.bodyMarkdown)
    }
    setDirty(true)
  }

  return (
    <form ref={formRef} className="space-y-6" onSubmit={(event) => event.preventDefault()} onChange={() => setDirty(true)}>
      {embedded ? null : (
        <div>
          <p className="section-kicker">{draft ? "Edit draft" : "New email"}</p>
          <h1 className="section-title mt-2">Compose an email</h1>
        </div>
      )}

      <section className="surface-card space-y-4 p-5 md:p-6" aria-labelledby="audience-heading">
        <h2 id="audience-heading" className="card-title">
          Audience
        </h2>
        <div className="max-w-md">
          <label htmlFor="campaign-audience" className={labelClass}>
            Send to
          </label>
          <select
            id="campaign-audience"
            className={selectClass}
            value={audience}
            onChange={(event) => setAudience(event.target.value)}
            aria-describedby="campaign-audience-count"
          >
            <option value="all_confirmed">All confirmed subscribers</option>
            {counts.tags.map((item) => (
              <option key={item.tag} value={`tag:${item.tag}`}>
                Tag: {item.tag}
              </option>
            ))}
            {tag && !counts.tags.some((item) => item.tag === tag) ? <option value={audience}>Tag: {tag}</option> : null}
          </select>
        </div>
        <p id="campaign-audience-count" aria-live="polite" className="text-sm text-foreground">
          <strong className="font-semibold text-heading">{recipientCount}</strong> confirmed{" "}
          {recipientCount === 1 ? "recipient" : "recipients"}
        </p>
      </section>

      <section className="surface-card space-y-5 p-5 md:p-6" aria-labelledby="content-heading">
        <h2 id="content-heading" className="card-title">
          Content
        </h2>
        {embedded ? (
          linked ? (
            <p className="break-words text-sm text-muted-foreground">
              Includes a "Read the full post" button to{" "}
              <span className="break-all text-heading">{readFullPostButton(linked.slug).url}</span>
            </p>
          ) : null
        ) : (
        <div className="max-w-xl">
          <label htmlFor="campaign-update" className={labelClass}>
            Start from an update
          </label>
          <select
            id="campaign-update"
            className={selectClass}
            value={linked?.id ?? ""}
            onChange={(event) => startFromUpdate(event.target.value)}
            aria-describedby="campaign-update-hint"
          >
            <option value="">No linked update</option>
            {posts.map((post) => (
              <option key={post.id} value={post.id}>
                {post.title}
              </option>
            ))}
          </select>
          <p id="campaign-update-hint" className="mt-1.5 text-sm text-muted-foreground">
            Fills in the subject and summary and adds a "Read the full post" button.
          </p>
        </div>
        )}
        <div>
          <label htmlFor="campaign-name" className={labelClass}>
            Campaign name <span className="font-normal text-muted-foreground">(only shown in admin)</span>
          </label>
          <Input id="campaign-name" value={name} onChange={(event) => setName(event.target.value)} maxLength={200} />
        </div>
        <div>
          <label htmlFor="campaign-subject" className={labelClass}>
            Subject
          </label>
          <Input id="campaign-subject" value={subject} onChange={(event) => setSubject(event.target.value)} maxLength={160} />
        </div>
        <div>
          <label htmlFor="campaign-preview-text" className={labelClass}>
            Preview text
          </label>
          <Input id="campaign-preview-text" value={previewText} onChange={(event) => setPreviewText(event.target.value)} maxLength={200} />
        </div>
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <label htmlFor="campaign-body" className="text-sm font-medium text-heading">
              Markdown body
            </label>
            <div className="flex gap-2" role="group" aria-label="Editor view">
              <Button type="button" size="sm" variant={preview ? "secondary" : "default"} aria-pressed={!preview} onClick={() => setPreview(false)}>
                Write
              </Button>
              <Button type="button" size="sm" variant={preview ? "default" : "secondary"} aria-pressed={preview} onClick={() => setPreview(true)}>
                Preview
              </Button>
            </div>
          </div>
          <Textarea
            id="campaign-body"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            className={preview ? "hidden" : "min-h-[22rem] font-mono text-sm"}
          />
          {preview ? <EmailPreview html={previewHtml} /> : null}
        </div>
      </section>

      <section className="surface-card space-y-4 p-5 md:p-6" aria-labelledby="send-heading">
        <h2 id="send-heading" className="card-title">
          Send
        </h2>
        <p className="text-sm text-muted-foreground">
          Emails go out in small batches, up to {dailyLimit} a day. Keep this tab open while sending.
        </p>
        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}
        <div className="flex flex-wrap gap-3">
          <Button type="button" disabled={pending || recipientCount === 0} onClick={() => valid() && setConfirming(true)}>
            Send to {people(recipientCount)}
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={pending}
            onClick={() =>
              valid() &&
              act(async () => {
                const result = await sendTestCampaignAction(input)
                if (result.ok) toast(result.message)
                else setError(result.message)
              })
            }
          >
            Send test to me
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={pending}
            onClick={() =>
              valid() &&
              act(async () => {
                const result = await saveCampaignDraftAction(input)
                if (!result.ok) return setError(result.message)
                setId(result.id ?? null)
                setDirty(false)
                toast(result.message)
              })
            }
          >
            Save draft
          </Button>
          {embedded ? (
            <Button type="button" variant="ghost" onClick={embedded.onCancel}>
              Cancel
            </Button>
          ) : (
            <Button asChild variant="ghost">
              <Link href="/admin/subscribers/campaigns">Cancel</Link>
            </Button>
          )}
        </div>
      </section>

      <CrmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title={`Send to ${people(recipientCount)}?`}
        description={`"${subject.trim()}" will be sent to ${people(recipientCount)}.`}
      >
        <div className="flex flex-wrap gap-3">
          <Button
            type="button"
            disabled={pending}
            onClick={() =>
              act(async () => {
                const result = await startCampaignAction(input, recipientCount)
                if (result.id) setId(result.id)
                if (!result.ok || !result.id) {
                  setConfirming(false)
                  setError(result.message)
                  if (embedded) setFreshCounts(await getAudienceCountsAction())
                  else router.refresh()
                  return
                }
                setGuardBypass(true)
                if (embedded && result.campaign) {
                  setDirty(false)
                  setConfirming(false)
                  embedded.onStarted(result.campaign)
                  return
                }
                router.push(`/admin/subscribers/campaigns/${result.id}?send=1`)
              })
            }
          >
            {pending ? "Starting…" : "Yes, send now"}
          </Button>
          <Button type="button" variant="secondary" onClick={() => setConfirming(false)}>
            Cancel
          </Button>
        </div>
      </CrmDialog>
    </form>
  )
}
