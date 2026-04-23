import "dotenv/config"
import { PrismaClient } from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import { Pool } from "pg"
import bcrypt from "bcryptjs"

const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
  const username = process.env.ADMIN_USERNAME ?? "admin"
  const password = process.env.ADMIN_PASSWORD ?? "admin1234"

  const hashed = await bcrypt.hash(password, 12)

  const user = await prisma.user.upsert({
    where: { username },
    update: {},
    create: { username, password: hashed },
  })

  console.log(`✓ Admin-User erstellt: ${user.username}`)
  console.log(`  Passwort: ${password}`)
  console.log(`  WICHTIG: Passwort nach dem ersten Login ändern!`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
