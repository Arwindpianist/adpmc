"use client"

import { useMemo, useState, useTransition, type FormEvent, type ReactNode } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import {
  addSubscriberAction,
  deleteSubscriberAction,
  editSubscriberAction,
  sendOneOffAction,
  unsubscribeSubscriberAction,
} from "@/app/admin/crm-actions"
import { checkboxClass, CrmDialog, labelClass, Pill, selectClass } from "@/components/admin/crm/ui"
import { useToast } from "@/components/admin/ToastProvider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  SOURCE_LABELS,
  STATUS_LABELS,
  type CrmResult,
  type SubscriberSource,
  type SubscriberStatus,
  type SubscriberView,
} from "@/lib/email/shared"
import { formatDisplayDate } from "@/lib/format"

type Modal = { kind: "add" } | { kind: "edit" | "email" | "delete" | "unsubscribe"; subscriber: SubscriberView }

const STATUSES: SubscriberStatus[] = ["confirmed", "pending", "unsubscribed"]
const SOURCES = Object.keys(SOURCE_LABELS) as SubscriberSource[]

function Field({ id, label, children, hint }: { id: string; label: string; children: ReactNode; hint?: string }) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      {children}
      {hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

function value(form: FormData, key: string) {
  return String(form.get(key) ?? "")
}

export default function SubscribersAdmin({ subscribers }: { subscribers: SubscriberView[] }) {
  const router = useRouter()
  const toast = useToast()
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState<"all" | SubscriberStatus>("all")
  const [source, setSource] = useState<"all" | SubscriberSource>("all")
  const [tag, setTag] = useState("all")
  const [ref, setRef] = useState("all")
  const [modal, setModal] = useState<Modal | null>(null)
  const [error, setError] = useState("")
  const [pending, startTransition] = useTransition()

  const counts = useMemo(() => {
    const result = { confirmed: 0, pending: 0, unsubscribed: 0 }
    for (const subscriber of subscribers) result[subscriber.status] += 1
    return result
  }, [subscribers])

  const tags = useMemo(() => [...new Set(subscribers.flatMap((subscriber) => subscriber.tags))].sort(), [subscribers])

  const refs = useMemo(
    () => [...new Set(subscribers.flatMap((subscriber) => (subscriber.ref ? [subscriber.ref] : [])))].sort(),
    [subscribers]
  )

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return subscribers.filter((subscriber) => {
      if (status !== "all" && subscriber.status !== status) return false
      if (source !== "all" && subscriber.source !== source) return false
      if (tag !== "all" && !subscriber.tags.includes(tag)) return false
      if (ref === "none" && subscriber.ref) return false
      if (ref.startsWith("ref:") && subscriber.ref !== ref.slice(4)) return false
      return !needle || `${subscriber.email} ${subscriber.name} ${subscriber.ref ?? ""}`.toLowerCase().includes(needle)
    })
  }, [query, ref, source, status, subscribers, tag])

  function open(next: Modal) {
    setError("")
    setModal(next)
  }

  function run(action: () => Promise<CrmResult>) {
    setError("")
    startTransition(async () => {
      try {
        const result = await action()
        router.refresh()
        if (!result.ok) {
          setError(result.message)
          return
        }
        toast(result.message)
        setModal(null)
      } catch {
        setError("Something went wrong. Please try again.")
      }
    })
  }

  function submit(handler: (form: FormData) => Promise<CrmResult>) {
    return (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      const form = new FormData(event.currentTarget)
      run(() => handler(form))
    }
  }

  const errorNote = error ? (
    <p role="alert" className="text-sm text-destructive">
      {error}
    </p>
  ) : null

  const close = () => setModal(null)

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="section-kicker">Subscribers</p>
          <h1 className="section-title mt-2">Manage subscribers</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="secondary">
            <a href="/admin/subscribers/export" download>
              Export CSV
            </a>
          </Button>
          <Button type="button" variant="secondary" onClick={() => open({ kind: "add" })}>
            Add subscriber
          </Button>
          <Button asChild>
            <Link href="/admin/subscribers/campaigns/new">New email</Link>
          </Button>
        </div>
      </div>

      <dl className="grid grid-cols-3 gap-3">
        {STATUSES.map((item) => (
          <div key={item} className="surface-card-soft min-w-0 p-3 sm:p-5">
            <dt className="truncate text-xs text-muted-foreground sm:text-sm">{STATUS_LABELS[item]}</dt>
            <dd className="mt-1 text-2xl font-semibold text-heading">{counts[item]}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Field id="sub-search" label="Search">
          <Input id="sub-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Email or name" />
        </Field>
        <Field id="sub-status" label="Status">
          <select id="sub-status" className={selectClass} value={status} onChange={(event) => setStatus(event.target.value as typeof status)}>
            <option value="all">All statuses</option>
            {STATUSES.map((item) => (
              <option key={item} value={item}>
                {STATUS_LABELS[item]}
              </option>
            ))}
          </select>
        </Field>
        <Field id="sub-source" label="Source">
          <select id="sub-source" className={selectClass} value={source} onChange={(event) => setSource(event.target.value as typeof source)}>
            <option value="all">All sources</option>
            {SOURCES.map((item) => (
              <option key={item} value={item}>
                {SOURCE_LABELS[item]}
              </option>
            ))}
          </select>
        </Field>
        <Field id="sub-ref" label="Ref">
          <select id="sub-ref" className={selectClass} value={ref} onChange={(event) => setRef(event.target.value)}>
            <option value="all">All refs</option>
            <option value="none">No ref</option>
            {refs.map((item) => (
              <option key={item} value={`ref:${item}`}>
                {item}
              </option>
            ))}
          </select>
        </Field>
        <Field id="sub-tag" label="Tag">
          <select id="sub-tag" className={selectClass} value={tag} onChange={(event) => setTag(event.target.value)}>
            <option value="all">All tags</option>
            {tags.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <p aria-live="polite" className="text-sm text-muted-foreground">
        Showing {filtered.length} of {subscribers.length}
      </p>

      {filtered.length === 0 ? (
        <div className="surface-card p-8 text-center">
          <h2 className="card-title">{subscribers.length === 0 ? "No subscribers yet" : "No subscribers match these filters"}</h2>
          <p className="mt-3 text-sm text-muted-foreground">
            {subscribers.length === 0 ? "Signups from the updates pages will appear here." : "Clear the search or filters."}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {filtered.map((subscriber) => (
            <li key={subscriber.id} className="surface-card p-5">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="break-all text-base font-semibold text-heading">{subscriber.email}</h2>
                    <Pill tone={subscriber.status === "confirmed" ? "green" : subscriber.status === "pending" ? "teal" : "muted"}>
                      {STATUS_LABELS[subscriber.status]}
                    </Pill>
                  </div>
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    {subscriber.name || "No name"} · {SOURCE_LABELS[subscriber.source]} ·{" "}
                    {subscriber.ref ? <>Ref: {subscriber.ref} · </> : null}Joined{" "}
                    <time dateTime={subscriber.createdAt}>{formatDisplayDate(subscriber.createdAt)}</time>
                  </p>
                  {subscriber.tags.length > 0 ? (
                    <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Tags">
                      {subscriber.tags.map((item) => (
                        <li key={item}>
                          <Pill>{item}</Pill>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button type="button" size="sm" variant="secondary" aria-label={`Edit ${subscriber.email}`} onClick={() => open({ kind: "edit", subscriber })}>
                    Edit
                  </Button>
                  {subscriber.status !== "unsubscribed" ? (
                    <>
                      <Button type="button" size="sm" variant="secondary" aria-label={`Email ${subscriber.email}`} onClick={() => open({ kind: "email", subscriber })}>
                        Email
                      </Button>
                      <Button type="button" size="sm" variant="ghost" aria-label={`Unsubscribe ${subscriber.email}`} onClick={() => open({ kind: "unsubscribe", subscriber })}>
                        Unsubscribe
                      </Button>
                    </>
                  ) : null}
                  <Button type="button" size="sm" variant="destructive" aria-label={`Delete ${subscriber.email}`} onClick={() => open({ kind: "delete", subscriber })}>
                    Delete
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <CrmDialog open={modal?.kind === "add"} onClose={close} title="Add subscriber">
        <form
          className="space-y-4"
          onSubmit={submit((form) =>
            addSubscriberAction({
              email: value(form, "email"),
              name: value(form, "name"),
              tags: value(form, "tags"),
              notes: value(form, "notes"),
              consent: form.get("consent") === "on",
            })
          )}
        >
          <Field id="add-email" label="Email">
            <Input id="add-email" name="email" type="email" required maxLength={254} />
          </Field>
          <Field id="add-name" label="Name">
            <Input id="add-name" name="name" maxLength={80} />
          </Field>
          <Field id="add-tags" label="Tags" hint="Separate tags with commas.">
            <Input id="add-tags" name="tags" aria-describedby="add-tags-hint" />
          </Field>
          <Field id="add-notes" label="Notes">
            <Textarea id="add-notes" name="notes" maxLength={5000} className="min-h-24" />
          </Field>
          <div>
            <label htmlFor="add-consent" className="flex min-h-11 items-center gap-3 text-sm font-medium text-heading">
              <input id="add-consent" name="consent" type="checkbox" className={checkboxClass} aria-describedby="add-consent-hint" />
              They gave consent
            </label>
            <p id="add-consent-hint" className="text-sm text-muted-foreground">
              Ticked subscribers are confirmed straight away. Otherwise we'll email them a confirmation link.
            </p>
          </div>
          {errorNote}
          <Button type="submit" disabled={pending}>
            {pending ? "Adding…" : "Add subscriber"}
          </Button>
        </form>
      </CrmDialog>

      <CrmDialog
        open={modal?.kind === "edit"}
        onClose={close}
        title="Edit subscriber"
        description={modal?.kind === "edit" ? modal.subscriber.email : undefined}
      >
        {modal?.kind === "edit" ? (
          <form
            className="space-y-4"
            onSubmit={submit((form) =>
              editSubscriberAction(modal.subscriber.id, { name: value(form, "name"), tags: value(form, "tags"), notes: value(form, "notes") })
            )}
          >
            <Field id="edit-name" label="Name">
              <Input id="edit-name" name="name" defaultValue={modal.subscriber.name} maxLength={80} />
            </Field>
            <Field id="edit-tags" label="Tags" hint="Separate tags with commas.">
              <Input id="edit-tags" name="tags" defaultValue={modal.subscriber.tags.join(", ")} aria-describedby="edit-tags-hint" />
            </Field>
            <Field id="edit-notes" label="Notes">
              <Textarea id="edit-notes" name="notes" defaultValue={modal.subscriber.notes} maxLength={5000} />
            </Field>
            {errorNote}
            <Button type="submit" disabled={pending}>
              {pending ? "Saving…" : "Save"}
            </Button>
          </form>
        ) : null}
      </CrmDialog>

      <CrmDialog
        open={modal?.kind === "email"}
        onClose={close}
        title="Send an email"
        description={modal?.kind === "email" ? `To ${modal.subscriber.email}` : undefined}
      >
        {modal?.kind === "email" ? (
          <form
            className="space-y-4"
            onSubmit={submit((form) =>
              sendOneOffAction(modal.subscriber.id, {
                subject: value(form, "subject"),
                body: value(form, "body"),
                marketing: form.get("marketing") === "on",
              })
            )}
          >
            <Field id="mail-subject" label="Subject">
              <Input id="mail-subject" name="subject" required maxLength={160} />
            </Field>
            <Field id="mail-body" label="Body" hint="Markdown is supported. Our contact details are added to the footer.">
              <Textarea id="mail-body" name="body" required className="min-h-48" aria-describedby="mail-body-hint" />
            </Field>
            {modal.subscriber.status === "confirmed" ? (
              <label htmlFor="mail-marketing" className="flex min-h-11 items-center gap-3 text-sm text-heading">
                <input id="mail-marketing" name="marketing" type="checkbox" className={checkboxClass} />
                This is a marketing email (adds an unsubscribe link)
              </label>
            ) : (
              <p className="text-sm text-muted-foreground">This person hasn't confirmed yet, so only a personal reply can be sent.</p>
            )}
            {errorNote}
            <Button type="submit" disabled={pending}>
              {pending ? "Sending…" : "Send email"}
            </Button>
          </form>
        ) : null}
      </CrmDialog>

      <CrmDialog
        open={modal?.kind === "delete" || modal?.kind === "unsubscribe"}
        onClose={close}
        title={modal?.kind === "delete" ? "Delete this subscriber?" : "Unsubscribe this person?"}
        description={
          modal?.kind === "delete"
            ? `${modal.subscriber.email} and their email history will be permanently removed.`
            : modal?.kind === "unsubscribe"
              ? `${modal.subscriber.email} will stop receiving emails.`
              : undefined
        }
      >
        {modal?.kind === "delete" || modal?.kind === "unsubscribe" ? (
          <div className="space-y-4">
            {errorNote}
            <div className="flex flex-wrap gap-3">
              <Button
                type="button"
                variant={modal.kind === "delete" ? "destructive" : "default"}
                disabled={pending}
                onClick={() =>
                  run(() =>
                    modal.kind === "delete" ? deleteSubscriberAction(modal.subscriber.id) : unsubscribeSubscriberAction(modal.subscriber.id)
                  )
                }
              >
                {modal.kind === "delete" ? "Delete subscriber" : "Unsubscribe"}
              </Button>
              <Button type="button" variant="secondary" onClick={close}>
                Cancel
              </Button>
            </div>
          </div>
        ) : null}
      </CrmDialog>
    </div>
  )
}
