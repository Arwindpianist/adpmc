import { spawnSync } from "node:child_process"

function run(script: string) {
  const result = spawnSync(process.execPath, ["--experimental-strip-types", script], {
    stdio: "inherit",
    env: process.env,
  })
  if (result.status !== 0) {
    process.exit(result.status ?? 1)
  }
}

run("scripts/migrate.ts")
run("scripts/seed.ts")
