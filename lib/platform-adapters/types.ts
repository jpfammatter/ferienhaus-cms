import type { ListingData, PricingConfig } from "@prisma/client"

export type DateRange = { from: Date; to: Date }

export type ExternalBooking = {
  externalId: string
  guestName: string
  guestEmail?: string
  guestPhone?: string
  checkIn: Date
  checkOut: Date
  guests: number
  totalPrice: number
  currency: string
  status: "confirmed" | "pending" | "cancelled"
  message?: string
}

export interface PlatformAdapter {
  name: string
  slug: string

  testConnection(credentials: Record<string, string>): Promise<boolean>

  pushContent(
    credentials: Record<string, string>,
    listingId: string | null,
    data: ListingData,
  ): Promise<void>

  pushAvailability(
    credentials: Record<string, string>,
    listingId: string | null,
    blockedDates: DateRange[],
  ): Promise<void>

  pushPricing(
    credentials: Record<string, string>,
    listingId: string | null,
    pricing: PricingConfig,
  ): Promise<void>

  pullBookings(
    credentials: Record<string, string>,
    listingId: string | null,
  ): Promise<ExternalBooking[]>
}
