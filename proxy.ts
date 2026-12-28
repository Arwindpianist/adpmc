import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

import { prefersMarkdown } from "@/lib/accept"
import { markdownNotFoundBody } from "@/lib/markdown-not-found"
import { markdownHeaders, varyWithAccept } from "@/lib/http-vary"

const knownPages = new Set([
  "/",
  "/services",
  "/ai",
  "/msp",
  "/platforms",
  "/projects",
  "/about",
  "/partners",
  "/contact",
  "/book-call",
  "/book-call/success",
  "/networking",
  "/security",
  "/creative",
  "/payment-success",
  "/oauth/zoho",
  "/oauth/zoho/callback",
  "/go-local",
  "/updates",
  "/newsletter",
  "/privacy",
  "/subscribe/confirm",
  "/unsubscribe",
])

const SKIP_PROXY_HEADER = "x-adpmc-skip-proxy"

function normalizePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.slice(0, -1)
  }
  return pathname || "/"
}

function isAdminPath(pathname: string): boolean {
  return pathname === "/admin" || pathname.startsWith("/admin/")
}

function isUpdateArticlePath(pathname: string): boolean {
  return /^\/updates\/[^/]+$/.test(pathname)
}

function isKnownPath(pathname: string): boolean {
  if (knownPages.has(pathname)) return true
  if (isAdminPath(pathname)) return true
  if (isUpdateArticlePath(pathname)) return true
  if (/^\/updates\/[^/]+\/opengraph-image(-[a-z0-9]+)?$/.test(pathname)) return true
  if (pathname.startsWith("/markdown/")) return true
  return false
}

function markdownRewriteTarget(pathname: string): string | null {
  if (pathname === "/") return "/markdown/home"
  if (pathname === "/go-local") return "/markdown/go-local"
  if (pathname === "/updates") return "/markdown/updates"
  const updateMatch = pathname.match(/^\/updates\/([^/]+)$/)
  if (updateMatch) {
    return `/markdown/updates/${updateMatch[1]}`
  }
  return null
}

function withAcceptVary(response: NextResponse): NextResponse {
  response.headers.set("Vary", varyWithAccept(response.headers.get("Vary")))
  return response
}

async function htmlWithAcceptVary(request: NextRequest): Promise<NextResponse> {
  const headers = new Headers(request.headers)
  headers.set(SKIP_PROXY_HEADER, "1")
  headers.delete("accept-encoding")

  const upstream = await fetch(request.url, {
    method: request.method,
    headers,
    redirect: "manual",
  })

  const responseHeaders = new Headers(upstream.headers)
  responseHeaders.set("Vary", varyWithAccept(responseHeaders.get("Vary")))
  responseHeaders.delete("content-encoding")
  responseHeaders.delete("content-length")
  const location = responseHeaders.get("location")
  if (location) {
    responseHeaders.set("location", new URL(location, request.url).toString())
  }

  return new NextResponse(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: responseHeaders,
  })
}

export async function proxy(request: NextRequest) {
  if (request.headers.get(SKIP_PROXY_HEADER) === "1") {
    return NextResponse.next()
  }

  const pathname = normalizePath(request.nextUrl.pathname)
  const accept = request.headers.get("accept")
  const wantsMarkdown = prefersMarkdown(accept)
  const known = isKnownPath(pathname)

  if (isAdminPath(pathname)) {
    return withAcceptVary(NextResponse.next())
  }

  if (wantsMarkdown) {
    const target = markdownRewriteTarget(pathname)
    if (target) {
      return withAcceptVary(NextResponse.rewrite(new URL(target, request.url)))
    }
    if (!known) {
      return new NextResponse(markdownNotFoundBody, {
        status: 404,
        headers: markdownHeaders(),
      })
    }
  }

  const isFlightRequest =
    request.headers.get("rsc") === "1" ||
    Boolean(request.headers.get("next-router-state-tree")) ||
    Boolean(request.headers.get("next-router-prefetch"))

  if (markdownRewriteTarget(pathname) && !isFlightRequest) {
    return htmlWithAcceptVary(request)
  }

  return withAcceptVary(NextResponse.next())
}

export const config = {
  matcher: [
    "/((?!api/|_next/|.*\\.(?:xml|txt|md|ico|png|jpg|jpeg|webp|svg|gif|webmanifest|woff|woff2|ttf|map|json)$).*)",
  ],
}
