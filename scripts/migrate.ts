import { neon } from "@neondatabase/serverless"
import { drizzle } from "drizzle-orm/neon-http"
import { migrate } from "drizzle-orm/neon-http/migrator"

import { loadLocalEnv } from "./load-env.ts"

loadLocalEnv()

const connectionString = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL
if (!connectionString) {
  throw new Error("DATABASE_URL_UNPOOLED or DATABASE_URL is required to run migrations")
}

const sql = neon(connectionString)
const db = drizzle(sql)

await migrate(db, { migrationsFolder: "drizzle" })
console.log("Migrations applied")
