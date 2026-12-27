import { existsSync, readFileSync } from "node:fs"
import { resolve } from "node:path"

function applyEnvFile(filePath: string) {
  if (!existsSync(filePath)) return
  const raw = readFileSync(filePath, "utf8")
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith("#")) continue
    const separator = trimmed.indexOf("=")
    if (separator <= 0) continue
    const key = trimmed.slice(0, separator).trim()
    let value = trimmed.slice(separator + 1).trim()
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1)
    }
    if (process.env[key] === undefined) {
      process.env[key] = value
    }
  }
}

export function loadLocalEnv() {
  applyEnvFile(resolve(process.cwd(), ".env.local"))
  applyEnvFile(resolve(process.cwd(), ".env"))
}
