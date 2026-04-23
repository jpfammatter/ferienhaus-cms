"use client"

import { useState, useEffect } from "react"
import { useNode } from "@craftjs/core"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { format } from "date-fns"
import { de } from "date-fns/locale"
import { CalendarIcon } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
  title?: string
  pricePerNight?: number
}

export function ContactFormModuleView({
  title = "Buchungsanfrage",
  pricePerNight = 150,
}: ContactFormModuleProps) {
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState("")
  const [unavailableDates, setUnavailableDates] = useState<{checkIn: Date, checkOut: Date}[]>([])
  const [bookingMode, setBookingMode] = useState<"FLEXIBLE" | "WEEKLY">("FLEXIBLE")
  const [weeklyCheckInDay, setWeeklyCheckInDay] = useState<number>(6)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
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
            data.map((d: any) => ({
              checkIn: new Date(d.checkIn),
              checkOut: new Date(d.checkOut),
            }))
          )
        }
      })
      .catch(() => {})

    fetch("/api/settings")
      .then((r) => r.json())
      .then((s) => {
        if (s?.bookingMode) setBookingMode(s.bookingMode)
        if (typeof s?.weeklyCheckInDay === "number") setWeeklyCheckInDay(s.weeklyCheckInDay)
      })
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
      if (checkInValue) {
        const ci = new Date(checkInValue)
        if (date <= ci) return true
      }
      return false
    }
    if (checkInValue) {
      const ci = new Date(checkInValue)
      if (date <= ci) return true
    }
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
    if (ruleError) {
      setError(ruleError)
      return
    }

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
        if (errorData.error && typeof errorData.error === "string") {
          setError(errorData.error)
        } else {
          setError("Fehler beim Senden. Bitte versuchen Sie es erneut.")
        }
      } catch {
        setError("Fehler beim Senden. Bitte versuchen Sie es erneut.")
      }
    }
  }

  return (
    <Card id="buchung" className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {success ? (
          <div className="text-green-600 font-medium py-4 text-center">
            ✓ Ihre Anfrage wurde erfolgreich gesendet! Wir melden uns bald bei Ihnen.
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Vorname</Label>
                <Input {...register("firstName")} />
                {errors.firstName && <p className="text-xs text-destructive mt-1">{errors.firstName.message}</p>}
              </div>
              <div>
                <Label>Nachname</Label>
                <Input {...register("lastName")} />
                {errors.lastName && <p className="text-xs text-destructive mt-1">{errors.lastName.message}</p>}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>E-Mail</Label>
                <Input type="email" {...register("email")} />
                {errors.email && <p className="text-xs text-destructive mt-1">{errors.email.message}</p>}
              </div>
              <div>
                <Label>Telefon (optional)</Label>
                <Input {...register("phone")} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col">
                <Label className="mb-2">Anreise</Label>
                <Popover>
                  <PopoverTrigger
                    type="button"
                    className={cn(
                      buttonVariants({ variant: "outline" }),
                      "w-full justify-start text-left font-normal border-[#dddddd]",
                      !checkInValue && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {checkInValue ? format(new Date(checkInValue), "PPP", { locale: de }) : <span>Datum wählen</span>}
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={checkInValue ? new Date(checkInValue) : undefined}
                      onSelect={(date) => {
                        if (date) {
                          const offset = date.getTimezoneOffset()
                          const localDate = new Date(date.getTime() - (offset*60*1000))
                          setValue("checkIn", localDate.toISOString().split('T')[0], { shouldValidate: true })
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
                <Label className="mb-2">Abreise</Label>
                <Popover>
                  <PopoverTrigger
                    type="button"
                    className={cn(
                      buttonVariants({ variant: "outline" }),
                      "w-full justify-start text-left font-normal border-[#dddddd]",
                      !checkOutValue && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {checkOutValue ? format(new Date(checkOutValue), "PPP", { locale: de }) : <span>Datum wählen</span>}
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={checkOutValue ? new Date(checkOutValue) : undefined}
                      onSelect={(date) => {
                        if (date) {
                          const offset = date.getTimezoneOffset()
                          const localDate = new Date(date.getTime() - (offset*60*1000))
                          setValue("checkOut", localDate.toISOString().split('T')[0], { shouldValidate: true })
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
              <Label>Anzahl Gäste</Label>
              <Input type="number" min={1} {...register("guests")} />
            </div>
            <div>
              <Label>Nachricht (optional)</Label>
              <Textarea rows={4} {...register("message")} />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Wird gesendet..." : "Anfrage senden"}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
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
        <Label>Titel</Label>
        <Input value={props.title ?? ""} onChange={(e) => setProp((p: ContactFormModuleProps) => (p.title = e.target.value))} />
      </div>
      <div>
        <Label>Preis pro Nacht (für Berechnung)</Label>
        <Input type="number" value={props.pricePerNight ?? 150} onChange={(e) => setProp((p: ContactFormModuleProps) => (p.pricePerNight = Number(e.target.value)))} />
      </div>
    </div>
  )
}

ContactFormModule.craft = {
  displayName: "Kontaktformular",
  props: { title: "Buchungsanfrage", pricePerNight: 150 },
  related: { settings: ContactFormSettings },
}
