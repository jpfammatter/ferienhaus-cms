import type { ListingData, PricingConfig } from "@prisma/client"
import type { DateRange, ExternalBooking, PlatformAdapter } from "./types"

const API_BASE = "https://api.airbnb.com/v2"

function authHeaders(credentials: Record<string, string>): Record<string, string> {
  const token = credentials.accessToken ?? credentials.apiKey
  if (!token) throw new Error("Airbnb: accessToken (bzw. apiKey) fehlt in den Credentials.")
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
    "X-Airbnb-API-Key": credentials.clientId ?? token,
  }
}

async function airbnbFetch(
  credentials: Record<string, string>,
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const headers = { ...authHeaders(credentials), ...(init.headers as Record<string, string> | undefined) }
  const res = await fetch(`${API_BASE}${path}`, { ...init, headers })
  if (!res.ok) {
    const body = await res.text().catch(() => "")
    throw new Error(`Airbnb API ${res.status} ${res.statusText}: ${body.slice(0, 300)}`)
  }
  return res
}

export const airbnbAdapter: PlatformAdapter = {
  name: "Airbnb",
  slug: "airbnb",

  async testConnection(credentials) {
    await airbnbFetch(credentials, "/users/me")
    return true
  },

  async pushContent(credentials, listingId, data: ListingData) {
    if (!listingId) throw new Error("Airbnb: listingId ist erforderlich")
    await airbnbFetch(credentials, `/listings/${listingId}`, {
      method: "PUT",
      body: JSON.stringify({
        name: data.title,
        summary: data.description,
        house_rules: data.houseRules ?? "",
        amenities: data.amenities,
      }),
    })
    await airbnbFetch(credentials, `/listings/${listingId}/photos`, {
      method: "PUT",
      body: JSON.stringify({ photos: data.images }),
    })
  },

  async pushAvailability(credentials, listingId, blockedDates: DateRange[]) {
    if (!listingId) throw new Error("Airbnb: listingId ist erforderlich")
    await airbnbFetch(credentials, `/calendar_days/${listingId}`, {
      method: "PUT",
      body: JSON.stringify({
        days: blockedDates.map((r) => ({
          start_date: r.from.toISOString().slice(0, 10),
          end_date: r.to.toISOString().slice(0, 10),
          availability: "unavailable",
        })),
      }),
    })
  },

  async pushPricing(credentials, listingId, pricing: PricingConfig) {
    if (!listingId) throw new Error("Airbnb: listingId ist erforderlich")
    await airbnbFetch(credentials, `/listings/${listingId}/pricing_settings`, {
      method: "PUT",
      body: JSON.stringify({
        default_daily_price: pricing.basePrice,
        cleaning_fee: pricing.cleaningFee,
        guests_included: pricing.extraGuestAfter,
        price_per_extra_person: pricing.extraGuestFee,
        minimum_nights: pricing.minStay,
        currency: pricing.currency,
      }),
    })

    const seasonal = Array.isArray(pricing.seasonalPrices) ? pricing.seasonalPrices : []
    if (seasonal.length > 0) {
      await airbnbFetch(credentials, `/listings/${listingId}/calendar_rules`, {
        method: "PUT",
        body: JSON.stringify({
          seasonal_pricing: seasonal,
        }),
      })
    }
  },

  async pullBookings(credentials, listingId) {
    if (!listingId) throw new Error("Airbnb: listingId ist erforderlich")
    const res = await airbnbFetch(
      credentials,
      `/reservations?listing_id=${encodeURIComponent(listingId)}&_limit=100`,
    )
    const json = (await res.json()) as { reservations?: Array<Record<string, unknown>> }
    const reservations = json.reservations ?? []

    return reservations.map((r): ExternalBooking => {
      const guest = (r.guest ?? {}) as Record<string, unknown>
      const status = typeof r.status === "string" ? r.status.toLowerCase() : "confirmed"
      const mapped: ExternalBooking["status"] =
        status === "cancelled" || status === "canceled"
          ? "cancelled"
          : status === "accepted" || status === "confirmed"
            ? "confirmed"
            : "pending"
      return {
        externalId: String(r.confirmation_code ?? r.id),
        guestName: String(guest.full_name ?? guest.first_name ?? "Airbnb-Gast"),
        guestEmail: typeof guest.email === "string" ? guest.email : undefined,
        guestPhone: typeof guest.phone === "string" ? guest.phone : undefined,
        checkIn: new Date(String(r.start_date ?? r.check_in)),
        checkOut: new Date(String(r.end_date ?? r.check_out)),
        guests: Number(r.number_of_guests ?? r.guests ?? 1),
        totalPrice: Number(r.total_paid_amount_accurate ?? r.total_price ?? 0),
        currency: String(r.currency ?? "CHF"),
        status: mapped,
        message: typeof r.message === "string" ? r.message : undefined,
      }
    })
  },
}
