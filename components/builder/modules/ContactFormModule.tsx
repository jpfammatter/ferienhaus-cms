"use client"

import { useState } from "react"
import { useNode } from "@craftjs/core"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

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

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema) as any,
    defaultValues: { guests: 2 },
  })
  const checkInValue = watch("checkIn")
  const today = todayIso()
  const minCheckOut = checkInValue
    ? new Date(new Date(checkInValue).getTime() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
    : today

  async function onSubmit(data: Record<string, unknown>) {
    const typed = data as FormData
    setError("")
    const checkIn = new Date(typed.checkIn)
    const checkOut = new Date(typed.checkOut)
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
      setError("Fehler beim Senden. Bitte versuchen Sie es erneut.")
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
              <div>
                <Label>Anreise</Label>
                <Input type="date" min={today} {...register("checkIn")} />
                {errors.checkIn && <p className="text-xs text-destructive mt-1">{errors.checkIn.message}</p>}
              </div>
              <div>
                <Label>Abreise</Label>
                <Input type="date" min={minCheckOut} {...register("checkOut")} />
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
