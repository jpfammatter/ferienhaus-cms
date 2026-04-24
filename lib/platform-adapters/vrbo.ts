import type { PlatformAdapter } from "./types"

function notImplemented(method: string): never {
  throw new Error(
    `VRBO ${method}: Partner API noch nicht verdrahtet. Zugang läuft über das Vrbo/Expedia Group Partner Central Connectivity Programm.`,
  )
}

export const vrboAdapter: PlatformAdapter = {
  name: "VRBO",
  slug: "vrbo",

  async testConnection() {
    notImplemented("testConnection")
  },

  async pushContent() {
    notImplemented("pushContent")
  },

  async pushAvailability() {
    notImplemented("pushAvailability")
  },

  async pushPricing() {
    notImplemented("pushPricing")
  },

  async pullBookings() {
    notImplemented("pullBookings")
  },
}
