import { neon } from "@neondatabase/serverless"
import { drizzle } from "drizzle-orm/neon-http"

import * as schema from "@/lib/db/schema"

function requireDatabaseUrl(): string {
  const url = process.env.DATABASE_URL
  if (!url) {
    throw new Error("DATABASE_URL is not set")
  }
  return url
}

const globalForDb = globalThis as unknown as {
  adpmcDb?: ReturnType<typeof drizzle<typeof schema>>
}

export function getDb() {
  if (!globalForDb.adpmcDb) {
    const sql = neon(requireDatabaseUrl())
    globalForDb.adpmcDb = drizzle(sql, { schema })
  }
  return globalForDb.adpmcDb
}

export const db = new Proxy({} as ReturnType<typeof getDb>, {
  get(_target, property, receiver) {
    return Reflect.get(getDb(), property, receiver)
  },
})
