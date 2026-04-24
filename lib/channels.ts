import type { ChannelConfig, BookingSource } from "@prisma/client"

export type ExternalBooking = {
  externalId: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  checkIn: Date
  checkOut: Date
  guests: number
  totalPrice: number
  message?: string
  status?: "PENDING" | "CONFIRMED" | "CANCELLED"
}

export type ChannelAdapter = {
  fetchBookings(channel: ChannelConfig): Promise<ExternalBooking[]>
}

const adapters: Partial<Record<BookingSource, ChannelAdapter>> = {}

export function registerAdapter(source: BookingSource, adapter: ChannelAdapter) {
  adapters[source] = adapter
}

export function getAdapter(source: BookingSource): ChannelAdapter | undefined {
  return adapters[source]
}

export const SOURCE_LABELS: Record<BookingSource, string> = {
  DIRECT: "Direkt",
  AIRBNB: "Airbnb",
  BOOKING: "Booking.com",
  VRBO: "Vrbo",
  SMOOBU: "Smoobu",
  HOSTAWAY: "Hostaway",
  HOSTEX: "Hostex",
  LODGIFY: "Lodgify",
  OTHER: "Anderer",
}

export const SOURCE_COLORS: Record<BookingSource, string> = {
  DIRECT: "#6366f1",
  AIRBNB: "#ff5a5f",
  BOOKING: "#003580",
  VRBO: "#3b5998",
  SMOOBU: "#0ea5e9",
  HOSTAWAY: "#f97316",
  HOSTEX: "#10b981",
  LODGIFY: "#8b5cf6",
  OTHER: "#64748b",
}
