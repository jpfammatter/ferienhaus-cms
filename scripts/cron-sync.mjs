// Löst den Channel-Sync aus (ersetzt den Vercel-Cron). Aufruf: npm run cron:sync
import "dotenv/config"

const { NEXTAUTH_URL, CRON_SECRET } = process.env
if (!NEXTAUTH_URL || !CRON_SECRET) {
  console.error("NEXTAUTH_URL und CRON_SECRET müssen gesetzt sein.")
  process.exit(1)
}

const res = await fetch(new URL("/api/sync/auto", NEXTAUTH_URL), {
  method: "POST",
  headers: { Authorization: `Bearer ${CRON_SECRET}` },
})
console.log(res.status, await res.text())
if (!res.ok) process.exitCode = 1
