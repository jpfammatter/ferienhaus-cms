"use client"

import { useState, useEffect } from "react"
import { useNode } from "@craftjs/core"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { format } from "date-fns"
import { de } from "date-fns/locale"
import { CalendarIcon, Phone, Mail, MapPin } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { validateBookingDates } from "@/lib/bookingRules"

const schema = z.object({
  firstName: z.string().min(1, "Pflichtfeld"),
  lastName: z.string().min(1, "Pflichtfeld"),
  email: z.string().email("Ungültige E-Mail"),
  phone: z.string().optional(),
  checkIn: z.string().min(1, "Pflichtfeld"),
  checkOut: z.string().min(1, "Pflichtfeld"),
  guests: z.coerce.number().int().min(1),
  message: z.string().optional(),
}).superRefine((data, ctx) => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const ci = new Date(data.checkIn)
  const co = new Date(data.checkOut)
  if (ci < today) {
    ctx.addIssue({ code: "custom", path: ["checkIn"], message: "Anreise darf nicht in der Vergangenheit liegen" })
  }
  if (co <= ci) {
    ctx.addIssue({ code: "custom", path: ["checkOut"], message: "Abreise muss nach der Anreise liegen" })
  }
})

type FormData = z.infer<typeof schema>

interface ContactFormModuleProps {
  eyebrow?: string
  heading?: string
  body?: string
  pricePerNight?: number
  anchorId?: string
}

const DEFAULTS: Required<ContactFormModuleProps> = {
  eyebrow: "ANFRAGE",
  heading: "Jetzt unverbindlich anfragen",
  body: "Erzählen Sie uns von Ihrem Wunschaufenthalt — wir melden uns innerhalb von 24 Stunden mit einem persönlichen Angebot bei Ihnen.",
  pricePerNight: 150,
  anchorId: "buchung",
}

type Settings = {
  bookingMode?: "FLEXIBLE" | "WEEKLY"
  weeklyCheckInDay?: number
  contactPhone?: string
  contactEmail?: string
  ownerStreet?: string
  ownerZip?: string
  ownerCity?: string
}

export function ContactFormModuleView(props: ContactFormModuleProps) {
  const { eyebrow, heading, body, pricePerNight, anchorId } = { ...DEFAULTS, ...props }
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState("")
  const [unavailableDates, setUnavailableDates] = useState<{ checkIn: Date; checkOut: Date }[]>([])
  const [settings, setSettings] = useState<Settings>({})

  const bookingMode = settings.bookingMode ?? "FLEXIBLE"
  const weeklyCheckInDay = settings.weeklyCheckInDay ?? 6

  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema) as any,
    defaultValues: { guests: 2 },
  })
  const checkInValue = watch("checkIn")
  const checkOutValue = watch("checkOut")

  useEffect(() => {
    fetch("/api/bookings/unavailable-dates")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setUnavailableDates(
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            data.map((d: any) => ({ checkIn: new Date(d.checkIn), checkOut: new Date(d.checkOut) })),
          )
        }
      })
      .catch(() => {})

    fetch("/api/settings")
      .then((r) => r.json())
      .then((s) => setSettings(s ?? {}))
      .catch(() => {})
  }, [])

  const isCheckInUnavailable = (date: Date) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    if (date < today) return true
    if (bookingMode === "WEEKLY" && date.getDay() !== weeklyCheckInDay) return true
    return unavailableDates.some((range) => date >= range.checkIn && date < range.checkOut)
  }

  const isCheckOutUnavailable = (date: Date) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    if (date < today) return true
    if (bookingMode === "WEEKLY") {
      if (date.getDay() !== weeklyCheckInDay) return true
      if (checkInValue && date <= new Date(checkInValue)) return true
      return false
    }
    if (checkInValue && date <= new Date(checkInValue)) return true
    return unavailableDates.some((range) => date >= range.checkIn && date < range.checkOut)
  }

  async function onSubmit(data: Record<string, unknown>) {
    const typed = data as FormData
    setError("")
    const checkIn = new Date(typed.checkIn)
    const checkOut = new Date(typed.checkOut)

    const ruleError = validateBookingDates(checkIn, checkOut, {
      mode: bookingMode,
      weeklyCheckInDay,
      minNights: 1,
    })
    if (ruleError) { setError(ruleError); return }

    const nights = Math.max(0, Math.round((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24)))
    const totalPrice = nights * pricePerNight

    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...typed, totalPrice }),
    })

    if (res.ok) {
      setSuccess(true)
    } else {
      try {
        const errorData = await res.json()
        setError(typeof errorData.error === "string" ? errorData.error : "Fehler beim Senden. Bitte versuchen Sie es erneut.")
      } catch {
        setError("Fehler beim Senden. Bitte versuchen Sie es erneut.")
      }
    }
  }

  const cityLine = [settings.ownerZip, settings.ownerCity].filter(Boolean).join(" ")
  const addressLine = [settings.ownerStreet, cityLine].filter(Boolean).join(", ")

  return (
    <section id={anchorId} className="w-full py-20 md:py-28 bg-white">
      <div className="max-w-6xl mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5">
            {eyebrow && (
              <p className="text-[11px] tracking-[0.25em] uppercase text-slate-500 mb-4">
                {eyebrow}
              </p>
            )}
            {heading && (
              <h2
                className="text-3xl md:text-5xl text-slate-900 tracking-tight leading-[1.15] mb-6"
                style={{ fontFamily: "var(--font-serif), Georgia, serif", fontWeight: 500 }}
              >
                {heading}
              </h2>
            )}
            {body && (
              <p className="text-base md:text-lg text-slate-600 leading-relaxed mb-8 whitespace-pre-line">
                {body}
              </p>
            )}
            <ul className="space-y-4">
              {settings.contactPhone && (
                <li className="flex items-start gap-3 text-sm">
                  <Phone className="h-5 w-5 text-slate-400 mt-0.5 shrink-0" strokeWidth={1.4} />
                  <a href={`tel:${settings.contactPhone.replace(/\s/g, "")}`} className="text-slate-700 hover:text-slate-950">
                    {settings.contactPhone}
                  </a>
                </li>
              )}
              {settings.contactEmail && (
                <li className="flex items-start gap-3 text-sm">
                  <Mail className="h-5 w-5 text-slate-400 mt-0.5 shrink-0" strokeWidth={1.4} />
                  <a href={`mailto:${settings.contactEmail}`} className="text-slate-700 hover:text-slate-950">
                    {settings.contactEmail}
                  </a>
                </li>
              )}
              {addressLine && (
                <li className="flex items-start gap-3 text-sm">
                  <MapPin className="h-5 w-5 text-slate-400 mt-0.5 shrink-0" strokeWidth={1.4} />
                  <span className="text-slate-700">{addressLine}</span>
                </li>
              )}
            </ul>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl bg-stone-50 p-7 md:p-9">
              {success ? (
                <div className="py-12 text-center">
                  <p className="text-2xl mb-2" style={{ fontFamily: "var(--font-serif), Georgia, serif", fontWeight: 500 }}>
                    Vielen Dank!
                  </p>
                  <p className="text-slate-600">
                    Ihre Anfrage ist eingegangen. Wir melden uns innerhalb von 24 Stunden bei Ihnen.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-xs uppercase tracking-wider text-slate-500">Vorname</Label>
                      <Input className="mt-1.5 bg-white" {...register("firstName")} />
                      {errors.firstName && <p className="text-xs text-destructive mt-1">{errors.firstName.message}</p>}
                    </div>
                    <div>
                      <Label className="text-xs uppercase tracking-wider text-slate-500">Nachname</Label>
                      <Input className="mt-1.5 bg-white" {...register("lastName")} />
                      {errors.lastName && <p className="text-xs text-destructive mt-1">{errors.lastName.message}</p>}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-xs uppercase tracking-wider text-slate-500">E-Mail</Label>
                      <Input type="email" className="mt-1.5 bg-white" {...register("email")} />
                      {errors.email && <p className="text-xs text-destructive mt-1">{errors.email.message}</p>}
                    </div>
                    <div>
                      <Label className="text-xs uppercase tracking-wider text-slate-500">Telefon</Label>
                      <Input className="mt-1.5 bg-white" {...register("phone")} />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col">
                      <Label className="text-xs uppercase tracking-wider text-slate-500 mb-1.5">Anreise</Label>
                      <Popover>
                        <PopoverTrigger
                          type="button"
                          className={cn(
                            buttonVariants({ variant: "outline" }),
                            "w-full justify-start text-left font-normal bg-white",
                            !checkInValue && "text-muted-foreground",
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {checkInValue ? format(new Date(checkInValue), "PPP", { locale: de }) : <span>Datum</span>}
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={checkInValue ? new Date(checkInValue) : undefined}
                            onSelect={(date) => {
                              if (date) {
                                const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
                                setValue("checkIn", localDate.toISOString().split("T")[0], { shouldValidate: true })
                              } else {
                                setValue("checkIn", "", { shouldValidate: true })
                              }
                            }}
                            disabled={isCheckInUnavailable}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      {errors.checkIn && <p className="text-xs text-destructive mt-1">{errors.checkIn.message}</p>}
                    </div>
                    <div className="flex flex-col">
                      <Label className="text-xs uppercase tracking-wider text-slate-500 mb-1.5">Abreise</Label>
                      <Popover>
                        <PopoverTrigger
                          type="button"
                          className={cn(
                            buttonVariants({ variant: "outline" }),
                            "w-full justify-start text-left font-normal bg-white",
                            !checkOutValue && "text-muted-foreground",
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {checkOutValue ? format(new Date(checkOutValue), "PPP", { locale: de }) : <span>Datum</span>}
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={checkOutValue ? new Date(checkOutValue) : undefined}
                            onSelect={(date) => {
                              if (date) {
                                const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
                                setValue("checkOut", localDate.toISOString().split("T")[0], { shouldValidate: true })
                              } else {
                                setValue("checkOut", "", { shouldValidate: true })
                              }
                            }}
                            disabled={isCheckOutUnavailable}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      {errors.checkOut && <p className="text-xs text-destructive mt-1">{errors.checkOut.message}</p>}
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs uppercase tracking-wider text-slate-500">Anzahl Gäste</Label>
                    <Input type="number" min={1} className="mt-1.5 bg-white" {...register("guests")} />
                  </div>
                  <div>
                    <Label className="text-xs uppercase tracking-wider text-slate-500">Nachricht (optional)</Label>
                    <Textarea rows={4} className="mt-1.5 bg-white" {...register("message")} />
                  </div>
                  {error && <p className="text-sm text-destructive">{error}</p>}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full inline-flex items-center justify-center rounded-full bg-slate-900 text-white px-6 py-3.5 text-sm font-medium tracking-wide hover:bg-slate-800 transition-colors disabled:opacity-50"
                  >
                    {isSubmitting ? "Wird gesendet..." : "Anfrage senden"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function ContactFormModule(props: ContactFormModuleProps) {
  const { connectors: { connect, drag } } = useNode()
  return (
    <div ref={(ref) => { if (ref) connect(drag(ref)) }} className="cursor-grab">
      <ContactFormModuleView {...props} />
    </div>
  )
}

function ContactFormSettings() {
  const { actions: { setProp }, props } = useNode((node) => ({ props: node.data.props as ContactFormModuleProps }))

  return (
    <div className="space-y-4 p-4">
      <div>
        <Label>Eyebrow</Label>
        <Input value={props.eyebrow ?? ""} onChange={(e) => setProp((p: ContactFormModuleProps) => (p.eyebrow = e.target.value))} />
      </div>
      <div>
        <Label>Überschrift</Label>
        <Input value={props.heading ?? ""} onChange={(e) => setProp((p: ContactFormModuleProps) => (p.heading = e.target.value))} />
      </div>
      <div>
        <Label>Text</Label>
        <Textarea rows={4} value={props.body ?? ""} onChange={(e) => setProp((p: ContactFormModuleProps) => (p.body = e.target.value))} />
      </div>
      <div>
        <Label>Preis pro Nacht (für Berechnung)</Label>
        <Input
          type="number"
          value={props.pricePerNight ?? 150}
          onChange={(e) => setProp((p: ContactFormModuleProps) => (p.pricePerNight = Number(e.target.value)))}
        />
      </div>
      <div>
        <Label>Anker-ID</Label>
        <Input value={props.anchorId ?? ""} onChange={(e) => setProp((p: ContactFormModuleProps) => (p.anchorId = e.target.value))} />
      </div>
      <p className="text-xs text-muted-foreground">
        Telefon, E-Mail und Adresse werden aus den Einstellungen (Tab Kontakt / Zahlung) gezogen.
      </p>
    </div>
  )
}

ContactFormModule.craft = {
  displayName: "Kontaktformular",
  props: DEFAULTS,
  related: { settings: ContactFormSettings },
}
