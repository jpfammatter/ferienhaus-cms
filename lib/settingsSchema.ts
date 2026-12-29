import { z } from "zod"

const CSS_VALUE = /^[#a-zA-Z0-9(),.%/ -]+$/
const text = z.string().max(191)
const money = z.number().min(0).max(1_000_000)
const css = text.regex(CSS_VALUE, "Ungültiger CSS-Wert")

export function safeCss(value: string, fallback: string): string {
  return CSS_VALUE.test(value) ? value : fallback
}

// Unbekannte Felder werden verworfen
export const settingsSchema = z
  .object({
    siteName: text,
    siteSubtitle: text,
    pricePerNight: money,
    cleaningFee: money,
    extraPerPerson: money,
    minNights: z.number().int().min(1).max(365),
    maxGuests: z.number().int().min(1).max(100),
    bookingMode: z.enum(["FLEXIBLE", "WEEKLY"]),
    weeklyCheckInDay: z.number().int().min(0).max(6),
    contactEmail: z.union([z.literal(""), z.string().email().max(191)]),
    contactPhone: text,
    ownerName: text,
    ownerStreet: text,
    ownerZip: text,
    ownerCity: text,
    ownerCountry: text,
    iban: text,
    paymentDueDays: z.number().int().min(0).max(365),
    primaryColor: css,
    accentColor: css,
    borderRadius: css,
    fontFamily: text,
    headerLogoText: text,
    headerCtaLabel: text,
    headerCtaLink: text.regex(/^($|#|\/|https?:\/\/|mailto:|tel:)/i, "Ungültiger Link"),
    footerDescription: z.string().max(2000),
    footerCopyright: text,
    channelsEnabled: z.boolean(),
  })
  .partial()
