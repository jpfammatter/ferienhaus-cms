import "dotenv/config"
import { PrismaClient } from "@prisma/client"
import { PrismaMariaDb } from "@prisma/adapter-mariadb"
import bcrypt from "bcryptjs"

async function main() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error("DATABASE_URL ist nicht gesetzt.")

  const username = process.env.ADMIN_USERNAME || "admin"
  const password = process.env.ADMIN_PASSWORD
  if (!password || password.length < 12) {
    throw new Error("ADMIN_PASSWORD muss gesetzt sein und mindestens 12 Zeichen haben.")
  }

  const prisma = new PrismaClient({ adapter: new PrismaMariaDb(url) })
  try {
    const existing = await prisma.user.findUnique({ where: { username } })
    if (existing && process.env.ADMIN_RESET !== "1") {
      console.log(`Admin-User ${username} existiert bereits, Passwort unverändert (ADMIN_RESET=1 setzt es neu).`)
      return
    }
    const hashed = await bcrypt.hash(password, 12)
    await prisma.user.upsert({
      where: { username },
      update: { password: hashed },
      create: { username, password: hashed },
    })
    console.log(`✓ Admin-User gespeichert: ${username}`)
  } finally {
    await prisma.$disconnect()
  }
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
