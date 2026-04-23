import { prisma } from "./prisma"
import type { Settings } from "@prisma/client"

export async function getSettings(): Promise<Settings> {
  return prisma.settings.upsert({
    where: { id: "singleton" },
    update: {},
    create: { id: "singleton" },
  })
}
