import { createHmac, timingSafeEqual } from "node:crypto"
import { cookies, headers } from "next/headers"
import { compare } from "bcryptjs"
import { eq, lt, sql } from "drizzle-orm"

import { db } from "@/lib/db"
import { loginAttempts } from "@/lib/db/schema"

export const ADMIN_SESSION_COOKIE = "adpmc_admin_session"
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7
const LOGIN_WINDOW_MS = 15 * 60 * 1000
const LOGIN_MAX_FAILURES = 5

type SessionPayload = {
  email: string
  exp: number
}

function requireEnv(name: string): string {
  const value = process.env[name]
  if (!value) {
    throw new Error(`${name} is not set`)
  }
  return value
}

function sign(value: string): string {
  return createHmac("sha256", requireEnv("ADMIN_SESSION_SECRET")).update(value).digest("base64url")
}

function encodeSession(payload: SessionPayload): string {
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url")
  return `${body}.${sign(body)}`
}

function decodeSession(token: string): SessionPayload | null {
  const [body, signature] = token.split(".")
  if (!body || !signature) return null
  const expected = sign(body)
  const left = Buffer.from(signature)
  const right = Buffer.from(expected)
  if (left.length !== right.length || !timingSafeEqual(left, right)) return null
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SessionPayload
    if (!payload?.email || typeof payload.exp !== "number") return null
    if (payload.exp * 1000 < Date.now()) return null
    if (payload.email !== process.env.ADMIN_EMAIL) return null
    return payload
  } catch {
    return null
  }
}

export async function getAdminSession(): Promise<SessionPayload | null> {
  const store = await cookies()
  const token = store.get(ADMIN_SESSION_COOKIE)?.value
  if (!token) return null
  return decodeSession(token)
}

export async function setAdminSession(email: string) {
  const store = await cookies()
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS
  store.set(ADMIN_SESSION_COOKIE, encodeSession({ email, exp }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  })
}

export async function clearAdminSession() {
  const store = await cookies()
  store.set(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  })
}

export async function getRequestIp(): Promise<string> {
  const headerStore = await headers()
  const forwarded = headerStore.get("x-forwarded-for")
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown"
  return headerStore.get("x-real-ip") || "unknown"
}

/** Minutes left on this IP's lockout, or 0 when another attempt is allowed. */
export async function getLoginLockoutMinutes(ip: string): Promise<number> {
  const [record] = await db.select().from(loginAttempts).where(eq(loginAttempts.ip, ip)).limit(1)
  if (!record || record.failedCount < LOGIN_MAX_FAILURES) return 0
  const remaining = record.expiresAt.getTime() - Date.now()
  return remaining > 0 ? Math.ceil(remaining / 60_000) : 0
}

export async function recordLoginFailure(ip: string) {
  const now = new Date()
  const expiresAt = new Date(now.getTime() + LOGIN_WINDOW_MS)
  const expired = sql`${loginAttempts.expiresAt} <= ${now.toISOString()}::timestamptz`

  await db
    .insert(loginAttempts)
    .values({ ip, failedCount: 1, firstFailedAt: now, lastFailedAt: now, expiresAt })
    .onConflictDoUpdate({
      target: loginAttempts.ip,
      set: {
        failedCount: sql`case when ${expired} then 1 else ${loginAttempts.failedCount} + 1 end`,
        firstFailedAt: sql`case when ${expired} then ${now.toISOString()}::timestamptz else ${loginAttempts.firstFailedAt} end`,
        lastFailedAt: now,
        expiresAt: sql`case when ${expired} then ${expiresAt.toISOString()}::timestamptz else ${loginAttempts.expiresAt} end`,
      },
    })
  await db.delete(loginAttempts).where(lt(loginAttempts.expiresAt, now))
}

export async function clearLoginFailures(ip: string) {
  await db.delete(loginAttempts).where(eq(loginAttempts.ip, ip))
}

function decodePasswordHash(): string {
  const encoded = requireEnv("ADMIN_PASSWORD_HASH")
  return Buffer.from(encoded, "base64").toString("utf8")
}

export async function verifyAdminCredentials(email: string, password: string): Promise<boolean> {
  const expectedEmail = process.env.ADMIN_EMAIL
  if (!expectedEmail) return false
  const emailMatches = email.trim().toLowerCase() === expectedEmail.trim().toLowerCase()
  const hash = decodePasswordHash()
  const passwordMatches = await compare(password, hash)
  return emailMatches && passwordMatches
}
