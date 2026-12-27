import { createHmac, timingSafeEqual } from "node:crypto"
import { cookies, headers } from "next/headers"
import { compare } from "bcryptjs"

export const ADMIN_SESSION_COOKIE = "adpmc_admin_session"
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7
const LOGIN_WINDOW_MS = 15 * 60 * 1000
const LOGIN_MAX_FAILURES = 5

type SessionPayload = {
  email: string
  exp: number
}

type AttemptRecord = {
  count: number
  resetAt: number
}

const loginAttempts = new Map<string, AttemptRecord>()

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

export function isLoginRateLimited(ip: string): boolean {
  const record = loginAttempts.get(ip)
  if (!record) return false
  if (record.resetAt < Date.now()) {
    loginAttempts.delete(ip)
    return false
  }
  return record.count >= LOGIN_MAX_FAILURES
}

export function recordLoginFailure(ip: string) {
  const now = Date.now()
  const record = loginAttempts.get(ip)
  if (!record || record.resetAt < now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + LOGIN_WINDOW_MS })
    return
  }
  record.count += 1
}

export function clearLoginFailures(ip: string) {
  loginAttempts.delete(ip)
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
