import type { PlatformAdapter } from "./types"

function notImplemented(method: string): never {
  throw new Error(
    `Booking.com ${method}: Connectivity API noch nicht verdrahtet. Zugang muss bei Booking.com beantragt werden (Connectivity Partner Programm).`,
  )
}

export const bookingComAdapter: PlatformAdapter = {
  name: "Booking.com",
  slug: "booking-com",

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
