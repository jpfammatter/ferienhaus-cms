type Rates = { pricePerNight: number; cleaningFee: number; extraPerPerson: number }

/** Gleiche Formel wie der Preis-Rechner, aber mit den Preisen aus den Einstellungen. */
export function calculateTotalPrice(checkIn: Date, checkOut: Date, guests: number, rates: Rates): number {
  const nights = Math.round((checkOut.getTime() - checkIn.getTime()) / 86_400_000)
  const total = nights * rates.pricePerNight + rates.cleaningFee + (guests - 1) * rates.extraPerPerson
  return Math.round(total * 100) / 100
}
