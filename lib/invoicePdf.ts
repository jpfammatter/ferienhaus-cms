import PDFDocument from "pdfkit"
import { SwissQRBill } from "swissqrbill/pdf"
import { isQRIBAN, calculateQRReferenceChecksum } from "swissqrbill/utils"
import type { Booking, Invoice, Settings } from "@prisma/client"

type Args = {
  invoice: Invoice
  booking: Booking
  settings: Settings
}

const CHF = (n: number) => n.toLocaleString("de-CH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const fmtDate = (d: Date) => new Date(d).toLocaleDateString("de-CH")

function diffDays(a: Date, b: Date) {
  return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24))
}

function buildQrReference(invoiceNumber: string): string {
  const digits = invoiceNumber.replace(/\D/g, "").slice(-26).padStart(26, "0")
  return digits + calculateQRReferenceChecksum(digits)
}

function splitStreet(line: string): { street: string; building?: string } {
  const m = line.match(/^(.*?)\s+(\d+\w*)\s*$/)
  if (m) return { street: m[1].trim(), building: m[2] }
  return { street: line }
}

export async function generateInvoicePdf({ invoice, booking, settings }: Args): Promise<Buffer> {
  const nights = diffDays(new Date(booking.checkIn), new Date(booking.checkOut))
  const total = booking.totalPrice
  const dueDate = new Date(invoice.issuedAt)
  dueDate.setDate(dueDate.getDate() + (settings.paymentDueDays || 14))

  const doc = new PDFDocument({ size: "A4", margin: 50, autoFirstPage: true })

  const chunks: Buffer[] = []
  doc.on("data", (c: Buffer) => chunks.push(c))
  const done = new Promise<Buffer>((resolve) => doc.on("end", () => resolve(Buffer.concat(chunks))))

  // Kopf
  doc.fontSize(20).font("Helvetica-Bold").text(settings.siteName || "Rechnung", { align: "left" })
  if (settings.siteSubtitle) {
    doc.fontSize(10).font("Helvetica").fillColor("#666").text(settings.siteSubtitle)
  }
  doc.moveDown(0.5)
  doc.fillColor("#000")

  // Absender
  if (settings.ownerName) {
    doc.fontSize(9).font("Helvetica").fillColor("#666")
    doc.text(`${settings.ownerName}, ${settings.ownerStreet}, ${settings.ownerZip} ${settings.ownerCity}`)
    doc.fillColor("#000")
  }

  // Empfänger
  doc.moveDown(2)
  doc.fontSize(11).font("Helvetica-Bold").text("Rechnung an:")
  doc.fontSize(11).font("Helvetica").text(`${booking.firstName} ${booking.lastName}`)
  doc.text(booking.email)
  if (booking.phone) doc.text(booking.phone)

  // Rechnungsmeta
  doc.moveDown(1)
  const metaY = doc.y
  doc.fontSize(11).font("Helvetica-Bold").text("Rechnungsnummer:", 50, metaY)
  doc.font("Helvetica").text(invoice.invoiceNumber, 200, metaY)
  doc.font("Helvetica-Bold").text("Datum:", 50, metaY + 15)
  doc.font("Helvetica").text(fmtDate(invoice.issuedAt), 200, metaY + 15)
  doc.font("Helvetica-Bold").text("Fällig bis:", 50, metaY + 30)
  doc.font("Helvetica").text(fmtDate(dueDate), 200, metaY + 30)

  doc.moveDown(3)

  // Aufenthalt
  doc.fontSize(13).font("Helvetica-Bold").text("Aufenthalt")
  doc.moveDown(0.5)
  doc.fontSize(11).font("Helvetica")
  doc.text(`Anreise: ${fmtDate(booking.checkIn)}`)
  doc.text(`Abreise: ${fmtDate(booking.checkOut)}`)
  doc.text(`Nächte: ${nights}`)
  doc.text(`Gäste: ${booking.guests}`)

  // Positionen
  doc.moveDown(1.5)
  doc.fontSize(13).font("Helvetica-Bold").text("Positionen")
  doc.moveDown(0.5)

  const tableTop = doc.y
  doc.fontSize(10).font("Helvetica-Bold")
  doc.text("Bezeichnung", 50, tableTop)
  doc.text("Menge", 320, tableTop, { width: 60, align: "right" })
  doc.text("Einzel", 380, tableTop, { width: 70, align: "right" })
  doc.text("Total", 450, tableTop, { width: 100, align: "right" })
  doc.moveTo(50, tableTop + 14).lineTo(550, tableTop + 14).stroke("#999")

  doc.font("Helvetica").fontSize(10)
  let y = tableTop + 22
  const pricePerNight = nights > 0 ? total / nights : total
  doc.text("Übernachtung", 50, y)
  doc.text(String(nights), 320, y, { width: 60, align: "right" })
  doc.text(`CHF ${CHF(pricePerNight)}`, 380, y, { width: 70, align: "right" })
  doc.text(`CHF ${CHF(total)}`, 450, y, { width: 100, align: "right" })

  y += 25
  doc.moveTo(50, y).lineTo(550, y).stroke("#999")
  y += 8
  doc.font("Helvetica-Bold").fontSize(12)
  doc.text("Total CHF", 320, y, { width: 130, align: "right" })
  doc.text(CHF(total), 450, y, { width: 100, align: "right" })

  doc.font("Helvetica").fontSize(9).fillColor("#666")
  doc.text(
    `Bitte zahlen Sie den Betrag bis spätestens ${fmtDate(dueDate)} mit dem unten angefügten QR-Einzahlungsschein.`,
    50, y + 40, { width: 500 }
  )
  doc.fillColor("#000")

  // QR-Bill
  if (settings.iban && settings.ownerName && settings.ownerStreet && settings.ownerZip && settings.ownerCity) {
    const ibanClean = settings.iban.replace(/\s/g, "").toUpperCase()
    const { street, building } = splitStreet(settings.ownerStreet)

    const qrData: ConstructorParameters<typeof SwissQRBill>[0] = {
      currency: "CHF",
      amount: total,
      creditor: {
        account: ibanClean,
        name: settings.ownerName,
        address: street,
        buildingNumber: building,
        zip: settings.ownerZip,
        city: settings.ownerCity,
        country: settings.ownerCountry || "CH",
      },
      debtor: {
        name: `${booking.firstName} ${booking.lastName}`,
        address: booking.email,
        zip: "0000",
        city: "Unbekannt",
        country: "CH",
      },
      message: `Rechnung ${invoice.invoiceNumber}`,
    }

    if (isQRIBAN(ibanClean)) {
      qrData.reference = buildQrReference(invoice.invoiceNumber)
      delete qrData.message
    }

    const qrBill = new SwissQRBill(qrData)
    qrBill.attachTo(doc)
  }

  doc.end()
  return done
}
