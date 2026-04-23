export type BookingMode = "FLEXIBLE" | "WEEKLY"

export const WEEKDAYS_DE = [
  { value: 0, label: "Sonntag" },
  { value: 1, label: "Montag" },
  { value: 2, label: "Dienstag" },
  { value: 3, label: "Mittwoch" },
  { value: 4, label: "Donnerstag" },
  { value: 5, label: "Freitag" },
  { value: 6, label: "Samstag" },
] as const

export function matchesWeeklyCheckInDay(date: Date, weekday: number): boolean {
  return date.getDay() === weekday
}

export function isWholeWeeks(checkIn: Date, checkOut: Date): boolean {
  const MS = 1000 * 60 * 60 * 24
  const diff = Math.round((checkOut.getTime() - checkIn.getTime()) / MS)
  return diff >= 7 && diff % 7 === 0
}

/**
 * Validiert Buchungsdaten gegen die globalen Buchungsregeln.
 * Gibt eine Fehlermeldung zurück, oder null wenn alles OK ist.
 */
export function validateBookingDates(
  checkIn: Date,
  checkOut: Date,
  opts: { mode: BookingMode; weeklyCheckInDay: number; minNights: number }
): string | null {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  if (checkIn < today) return "Anreise darf nicht in der Vergangenheit liegen"
  if (checkOut <= checkIn) return "Abreise muss nach der Anreise liegen"

  const MS = 1000 * 60 * 60 * 24
  const nights = Math.round((checkOut.getTime() - checkIn.getTime()) / MS)
  if (nights < opts.minNights) {
    return `Mindestaufenthalt ${opts.minNights} Nächte`
  }

  if (opts.mode === "WEEKLY") {
    if (!matchesWeeklyCheckInDay(checkIn, opts.weeklyCheckInDay)) {
      const wd = WEEKDAYS_DE.find((w) => w.value === opts.weeklyCheckInDay)?.label ?? "Samstag"
      return `Anreise nur an einem ${wd} möglich`
    }
    if (!isWholeWeeks(checkIn, checkOut)) {
      return "Aufenthalt muss ein Vielfaches von 7 Nächten sein"
    }
  }
  return null
}
