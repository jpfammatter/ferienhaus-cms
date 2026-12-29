import { PrismaClient } from "@prisma/client"
import { PrismaMariaDb } from "@prisma/adapter-mariadb"

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient }

function createPrismaClient() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error("DATABASE_URL ist nicht gesetzt.")
  return new PrismaClient({ adapter: new PrismaMariaDb(url) })
}

function getClient(): PrismaClient {
  return (globalForPrisma.prisma ??= createPrismaClient())
}

// Erst beim ersten Zugriff verbinden: `next build` lädt dieses Modul auch dort,
// wo weder DATABASE_URL noch die Datenbank verfügbar sind.
export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getClient()
    const value = Reflect.get(client, prop, client)
    return typeof value === "function" ? value.bind(client) : value
  },
})
