import { Suspense, type ReactNode } from "react"
import Link from "next/link"
import { redirect } from "next/navigation"
import {
  AlertTriangle,
  Database,
  Download,
  ExternalLink,
  FilePlus2,
  Inbox,
  Mail,
  Newspaper,
  Phone,
  Rss,
  Send,
  Triangle,
  type LucideIcon,
} from "lucide-react"

import { EmailUpdateButton } from "@/components/admin/crm/EmailUpdateSheet"
import { Pill } from "@/components/admin/crm/ui"
import ShareNewsletterCard from "@/components/admin/overview/ShareNewsletterCard"
import { DitherAccent } from "@/components/site/site-dither"
import { Button } from "@/components/ui/button"
import type { DitherPattern } from "@/components/ui/dither"
import { getAdminSession } from "@/lib/admin-auth"
import { getAdminOverview } from "@/lib/admin-overview"
import { campaignName, campaignStatusLabel, campaignTone, pauseMessage, SOURCE_LABELS, STATUS_LABELS } from "@/lib/email/shared"
import { formatDateTime, formatDisplayDate, mytHour, SITE_TIME_ZONE, toIsoDate } from "@/lib/format"

export const maxDuration = 60

export default async function AdminOverviewPage() {
  const session = await getAdminSession()
  if (!session) redirect("/admin/login")
  return (
    <Suspense fallback={<OverviewSkeleton />}>
      <Overview />
    </Suspense>
  )
}

const plural = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`

type QuickLink = { href: string; label: string; description: string; icon: LucideIcon; kind?: "download" | "file" | "external" }

const QUICK_LINKS: QuickLink[] = [
  { href: "/admin/updates/new", label: "New update", description: "Write a new post", icon: FilePlus2 },
  { href: "/admin/subscribers/campaigns/new", label: "New campaign", description: "Compose an email", icon: Send },
  { href: "/admin/subscribers/export", label: "Export subscribers CSV", description: "Download the full list", icon: Download, kind: "download" },
  { href: "/updates", label: "View /updates", description: "Open the public updates page", icon: Newspaper },
  { href: "/updates/rss.xml", label: "RSS feed", description: "Open the updates feed", icon: Rss, kind: "file" },
  { href: "/contact", label: "Contact page", description: "Open the public contact page", icon: Phone },
  { href: "https://mail.zoho.com", label: "Zoho Mail", description: "Check the inbox", icon: Inbox, kind: "external" },
  { href: "https://vercel.com/arwindpianists-projects/adpmc", label: "Vercel project", description: "Deployments and logs", icon: Triangle, kind: "external" },
  { href: "https://console.neon.tech/app/projects/icy-boat-39265670", label: "Neon console", description: "Database branches and tables", icon: Database, kind: "external" },
]

const linkFocus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"

function StatCard({ href, title, pattern, children }: { href: string; title: string; pattern: DitherPattern; children: ReactNode }) {
  return (
    <Link href={href} className={`surface-card flex min-w-0 flex-col overflow-hidden ${linkFocus}`}>
      <DitherAccent pattern={pattern} intensity={0.5} className="h-3 shrink-0 border-b border-border" />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
        {children}
      </div>
    </Link>
  )
}

function Alert({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <li className="flex flex-col gap-3 rounded-[16px] border border-border bg-secondary px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-start gap-3 text-sm text-heading">
        <AlertTriangle size={18} aria-hidden className="mt-0.5 shrink-0 text-primary" />
        <div className="min-w-0 break-words">{children}</div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </li>
  )
}

async function Overview() {
  const now = new Date()
  const data = await getAdminOverview(now)
  const { updates, subscribers, lastCampaign } = data
  const hour = mytHour(now)
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening"
  const today = new Intl.DateTimeFormat("en-GB", { timeZone: SITE_TIME_ZONE, weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(now)
  const latest = updates.latest[0]
  const usedPercent = Math.min(100, Math.round((data.sentToday / data.dailyLimit) * 100))
  const atCap = data.sentToday >= data.dailyLimit
  const hasAlerts = data.paused.length > 0 || data.capped.length > 0 || atCap || data.dryRun || subscribers.stalePending > 0
  const maxSource = Math.max(1, ...data.sources.map((row) => row.value))

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <section className="relative isolate overflow-hidden rounded-[20px] border border-border px-3 py-6 sm:px-8 sm:py-10">
        <DitherAccent pattern="horizon" intensity={0.6} className="absolute inset-0 -z-10" />
        <div className="surface-card max-w-3xl p-5 sm:p-7">
          <p className="section-kicker">Overview</p>
          <h1 className="section-title mt-2">{greeting}, Arwin</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            <time dateTime={toIsoDate(now)}>{today}</time>
          </p>
          <p className="mt-3 text-sm font-medium text-heading sm:text-base">
            {plural(updates.drafts, "draft")} waiting · {plural(subscribers.confirmed7, "new subscriber")} this week · {data.sentToday} of{" "}
            {data.dailyLimit} emails sent today
          </p>
        </div>
      </section>

      <section aria-labelledby="stats-heading">
        <h2 id="stats-heading" className="sr-only">
          Stats
        </h2>
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
          <StatCard href="/admin/updates" title="Updates" pattern="waves">
            <p className="text-heading">
              <span className="text-3xl font-semibold">{updates.published}</span> <span className="text-sm">published</span>
              <span className="ml-3 text-sm text-muted-foreground">{plural(updates.drafts, "draft")}</span>
            </p>
            <p className="mt-auto text-sm text-muted-foreground">
              {latest ? (
                <>
                  <span className="line-clamp-2 text-heading">{latest.title}</span>
                  <time dateTime={latest.publishedAt}>{formatDisplayDate(latest.publishedAt)}</time>
                </>
              ) : (
                "Nothing published yet"
              )}
            </p>
          </StatCard>

          <StatCard href="/admin/subscribers" title="Subscribers" pattern="aurora">
            <p className="text-heading">
              <span className="text-3xl font-semibold">{subscribers.confirmed}</span> <span className="text-sm">confirmed</span>
            </p>
            <p className="text-sm text-muted-foreground">
              {subscribers.pending} pending · {subscribers.unsubscribed} unsubscribed
            </p>
            <p className="mt-auto text-sm text-foreground">
              New confirmed: {subscribers.confirmed7} in 7 days · {subscribers.confirmed30} in 30 days
            </p>
          </StatCard>

          <StatCard href="/admin/subscribers/campaigns" title="Emails today" pattern="clouds">
            <p className="text-heading">
              <span className="text-3xl font-semibold">{data.sentToday}</span> <span className="text-sm">of {data.dailyLimit}</span>
            </p>
            <div
              role="progressbar"
              aria-label="Daily send limit used"
              aria-valuemin={0}
              aria-valuemax={data.dailyLimit}
              aria-valuenow={Math.min(data.sentToday, data.dailyLimit)}
              className="h-2 overflow-hidden rounded-full bg-secondary"
            >
              <div className="h-full rounded-full bg-primary" style={{ width: `${usedPercent}%` }} />
            </div>
            <p className="mt-auto text-sm text-muted-foreground">
              {Math.max(0, data.dailyLimit - data.sentToday)} left today{data.dryRun ? " (dry run)" : ""}
            </p>
          </StatCard>

          <StatCard
            href={lastCampaign ? `/admin/subscribers/campaigns/${lastCampaign.id}` : "/admin/subscribers/campaigns"}
            title="Last campaign"
            pattern="glow"
          >
            {lastCampaign ? (
              <>
                <p className="line-clamp-2 break-words font-semibold text-heading">{campaignName(lastCampaign)}</p>
                <div>
                  <Pill tone={campaignTone(lastCampaign)}>{campaignStatusLabel(lastCampaign)}</Pill>
                </div>
                <p className="mt-auto text-sm text-muted-foreground">
                  {plural(lastCampaign.recipientCount, "recipient")} ·{" "}
                  <time dateTime={lastCampaign.sentAt ?? lastCampaign.createdAt}>{formatDisplayDate(lastCampaign.sentAt ?? lastCampaign.createdAt)}</time>
                </p>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">No campaigns yet</p>
            )}
          </StatCard>
        </div>
      </section>

      {hasAlerts ? (
        <section aria-labelledby="alerts-heading">
          <h2 id="alerts-heading" className="sr-only">
            Alerts
          </h2>
          <ul className="space-y-3">
            {data.paused.map((campaign) => (
              <Alert
                key={campaign.id}
                action={
                  <Button asChild size="sm">
                    <Link href={`/admin/subscribers/campaigns/${campaign.id}?send=1`} prefetch={false} aria-label={`Resume ${campaignName(campaign)}`}>
                      Resume
                    </Link>
                  </Button>
                }
              >
                <p className="font-medium">{campaignName(campaign)}</p>
                <p className="text-muted-foreground">{pauseMessage(campaign.pauseReason)}</p>
              </Alert>
            ))}
            {data.capped.map((campaign) => (
              <Alert
                key={campaign.id}
                action={
                  <Button asChild size="sm" variant={atCap ? "outline" : "default"}>
                    <Link
                      href={`/admin/subscribers/campaigns/${campaign.id}${atCap ? "" : "?send=1"}`}
                      prefetch={false}
                      aria-label={`${atCap ? "View" : "Resume"} ${campaignName(campaign)}`}
                    >
                      {atCap ? "View" : "Resume"}
                    </Link>
                  </Button>
                }
              >
                <p className="font-medium">{campaignName(campaign)}</p>
                <p className="text-muted-foreground">{atCap ? pauseMessage("daily_limit") : "Paused at the daily cap. You can resume it now."}</p>
              </Alert>
            ))}
            {atCap && data.capped.length === 0 ? <Alert>The daily send limit of {data.dailyLimit} has been reached.</Alert> : null}
            {data.dryRun ? <Alert>Dry-run mode is active because the Zoho mail settings are missing. Emails are logged and not sent.</Alert> : null}
            {subscribers.stalePending > 0 ? (
              <Alert
                action={
                  <Button asChild size="sm" variant="outline">
                    <Link href="/admin/subscribers">Review</Link>
                  </Button>
                }
              >
                {plural(subscribers.stalePending, "pending subscriber")} {subscribers.stalePending === 1 ? "has" : "have"} waited more than 7 days to
                confirm.
              </Alert>
            ) : null}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="links-heading" className="space-y-4">
        <h2 id="links-heading" className="card-title">
          Quick links
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {QUICK_LINKS.map(({ href, label, description, icon: Icon, kind }) => {
            const className = `surface-card-soft flex h-full items-start gap-3 p-4 ${linkFocus}`
            const content = (
              <>
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Icon size={18} aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium text-heading">{label}</span>
                  <span className="block text-sm text-muted-foreground">{description}</span>
                </span>
                {kind === "external" ? (
                  <>
                    <ExternalLink size={16} aria-hidden className="mt-1 shrink-0 text-muted-foreground" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </>
                ) : null}
              </>
            )
            return (
              <li key={href}>
                {kind === "external" ? (
                  <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
                    {content}
                  </a>
                ) : kind ? (
                  <a href={href} download={kind === "download" ? "" : undefined} className={className}>
                    {content}
                  </a>
                ) : (
                  <Link href={href} prefetch={href.startsWith("/admin") ? undefined : false} className={className}>
                    {content}
                  </Link>
                )}
              </li>
            )
          })}
        </ul>
        <ShareNewsletterCard />
      </section>

      <section aria-labelledby="activity-heading" className="space-y-4">
        <h2 id="activity-heading" className="card-title">
          Recent activity
        </h2>
        <div className="grid gap-4 xl:grid-cols-2">
          <div className="surface-card min-w-0 p-5 md:p-6">
            <h3 className="font-semibold text-heading">Latest signups</h3>
            {data.recentSignups.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">No signups yet.</p>
            ) : (
              <ul className="mt-2 divide-y divide-border">
                {data.recentSignups.map((signup) => (
                  <li key={signup.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <div className="min-w-0">
                      <p className="break-all text-sm font-medium text-heading">{signup.email}</p>
                      <p className="text-xs text-muted-foreground">
                        {SOURCE_LABELS[signup.source]} · <time dateTime={signup.createdAt}>{formatDateTime(signup.createdAt)}</time>
                      </p>
                    </div>
                    <Pill tone={signup.status === "confirmed" ? "green" : signup.status === "pending" ? "teal" : "muted"}>
                      {STATUS_LABELS[signup.status]}
                    </Pill>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="surface-card min-w-0 p-5 md:p-6">
            <h3 className="font-semibold text-heading">Latest published updates</h3>
            {updates.latest.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">Nothing published yet.</p>
            ) : (
              <ul className="mt-2 divide-y divide-border">
                {updates.latest.map((post) => (
                  <li key={post.id} className="space-y-2 py-3">
                    <div>
                      <p className="break-words text-sm font-medium text-heading">{post.title}</p>
                      <time dateTime={post.publishedAt} className="text-xs text-muted-foreground">
                        {formatDisplayDate(post.publishedAt)}
                      </time>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button asChild size="sm" variant="secondary">
                        <Link href={`/admin/updates/${post.id}`} aria-label={`Edit: ${post.title}`}>
                          Edit
                        </Link>
                      </Button>
                      <Button asChild size="sm" variant="ghost">
                        <Link href={`/updates/${post.slug}`} prefetch={false} aria-label={`View: ${post.title}`}>
                          View
                        </Link>
                      </Button>
                      <EmailUpdateButton updateId={post.id} title={post.title} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="surface-card min-w-0 p-5 md:p-6">
            <h3 className="flex items-center gap-2 font-semibold text-heading">
              <Mail size={16} aria-hidden className="text-primary" />
              Signups by source/ref (30 days)
            </h3>
            {data.sources.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">No signups in the last 30 days.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {data.sources.map((row) => (
                  <li key={`${row.source}:${row.ref ?? ""}`}>
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                      <span className="min-w-0 break-words text-foreground">
                        {SOURCE_LABELS[row.source]}
                        {row.ref ? <span className="text-muted-foreground"> · {row.ref}</span> : null}
                      </span>
                      <span className="font-semibold text-heading">{row.value}</span>
                    </div>
                    <div aria-hidden className="mt-1 h-1.5 overflow-hidden rounded-full bg-secondary">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${(row.value / maxSource) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

function OverviewSkeleton() {
  const block = "surface-card animate-pulse motion-reduce:animate-none"
  return (
    <div role="status" className="mx-auto max-w-7xl space-y-8">
      <span className="sr-only">Loading overview</span>
      <div aria-hidden className={`${block} h-56`} />
      <div aria-hidden className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className={`${block} h-44`} />
        ))}
      </div>
      <div aria-hidden className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((item) => (
          <div key={item} className={`${block} h-20`} />
        ))}
      </div>
      <div aria-hidden className="grid gap-4 xl:grid-cols-2">
        <div className={`${block} h-72`} />
        <div className={`${block} h-72`} />
      </div>
    </div>
  )
}
