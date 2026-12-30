import { config } from "dotenv"
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import sharp from "sharp"
import { uploadDir } from "./lib/uploads"

config({ path: ".env.local" })
config({ path: ".env" })

// Setzt die deutsche Startseite samt Einstellungen zurück. Überschreibt Änderungen aus dem Editor,
// der bisherige Stand wird vorher nach data/backups gesichert.

const SEED_DIR = path.join(process.cwd(), "seed", "uploads")
const BACKUP_DIR = path.join(process.cwd(), "data", "backups")

const IMAGES = {
  aussen: { file: "09c0588d-47db-49e9-83f4-c11a25c7ee07.webp", name: "Chalet aussen" },
  oben: { file: "2684f160-fa32-432a-97f0-9daec5e0a589.webp", name: "Chalet von oben" },
  kapelle: { file: "31456489-3d68-49ea-b272-8a5bdabbc2cd.webp", name: "Kapelle Maria zum Schnee" },
  kueche: { file: "acaaf041-bf2a-4f46-a403-a2a86b6f50ae.webp", name: "Küche" },
  essen: { file: "51073ec9-4ec3-493e-a7f7-3a33ae3ac397.webp", name: "Essecke" },
  zimmer: { file: "0cbcbf99-3bbc-49bd-942e-6f505f1b9cec.webp", name: "Zimmer mit Sofa" },
  etagenbett: { file: "35788b47-7c2f-43b2-8922-a6a41f9307f6.webp", name: "Zimmer mit Etagenbett" },
  einzelbett: { file: "84c78a5a-8024-472e-84d6-f2beca2cbaa3.webp", name: "Zimmer mit Einzelbett" },
}
type ImageKey = keyof typeof IMAGES
const url = (key: ImageKey) => `/uploads/${IMAGES[key].file}`
const galleryItem = (key: ImageKey, category: string) => ({
  url: url(key),
  category,
  caption: IMAGES[key].name,
})

const PRICES = { pricePerNight: 105, cleaningFee: 150, extraPerPerson: 0 }

const modules: [id: string, type: string, displayName: string, props: Record<string, unknown>][] = [
  ["hero", "HeroModule", "Hero", {
    backgroundImage: url("aussen"),
    eyebrow: "BETTMERALP · ALETSCH ARENA",
    title: "Chalet Silberdistel",
    subtitle: "Heimelige und preiswerte Unterkunft an zentraler Lage in der Aletsch Arena",
    primaryCtaText: "Verfügbarkeit prüfen",
    primaryCtaLink: "#buchung",
    secondaryCtaText: "Mehr erfahren",
    secondaryCtaLink: "#erlebnis",
  }],
  ["section", "SectionModule", "Sektion", {
    eyebrow: "WILLKOMMEN",
    heading: "Ihr Rückzugsort in den Alpen",
    body: "Atemberaubende Sicht auf die Walliser 4000er, das Matterhorn und das Wahrzeichen der Bettmeralp, die Kapelle Maria zum Schnee.\n\nDer Skilift ist direkt über die Strasse oberhalb des Chalets erreichbar.",
    ctaText: "Zur Ausstattung",
    ctaLink: "#komfort",
    image: url("oben"),
    imageSide: "right",
    background: "white",
    anchorId: "erlebnis",
  }],
  ["info", "InfoBoxModule", "Info-Box", {
    columns: 4,
    items: [
      { icon: "heart", title: "Familienfreundlich", text: "5 Schlafplätze, Einfamilienhaus" },
      { icon: "snowflake", title: "Ski in / Ski out", text: "Skilift direkt oberhalb, inkl. Skiraum" },
      { icon: "mountain", title: "Panoramasicht", text: "Sicht auf die Walliser 4000er" },
      { icon: "sparkles", title: "Nichtraucherhaus", text: "Frische Luft im ganzen Haus" },
    ],
  }],
  ["slider", "SliderModule", "Galerie", {
    eyebrow: "GALERIE",
    heading: "Impressionen",
    anchorId: "galerie",
    items: [
      galleryItem("aussen", "Aussen"),
      galleryItem("zimmer", "Innen"),
      galleryItem("kueche", "Innen"),
      galleryItem("kapelle", "Umgebung"),
      galleryItem("essen", "Innen"),
      galleryItem("etagenbett", "Innen"),
      galleryItem("oben", "Aussen"),
      galleryItem("einzelbett", "Innen"),
    ],
  }],
  ["list", "ListModule", "Liste", {
    eyebrow: "AUSSTATTUNG",
    heading: "Alles für Ihre Ferien",
    body: "Ein ganzes Haus für Sie allein. Haustiere sind nicht erlaubt.",
    items: [
      { icon: "bed", text: "5 Schlafplätze: Doppelbett, Etagenbett, Einzelbett" },
      { icon: "utensils", text: "Küche mit Essecke" },
      { icon: "snowflake", text: "Skiraum" },
      { icon: "check", text: "Nichtraucherhaus" },
    ],
    ctaText: "Preise ansehen",
    ctaLink: "#preise",
    columns: 2,
    layout: "section-with-text",
    anchorId: "komfort",
  }],
  ["maps", "MapsModule", "Karte", {
    eyebrow: "LAGE & UMGEBUNG",
    heading: "Mitten in der Natur, nah an allem",
    body: "Die Station der Luftseilbahn ist ca. 5 Minuten entfernt. Das Chalet befindet sich unterhalb dem Restaurant Panorama, 1 Minute von der Bäckerei entfernt. Zum Dorfzentrum sind es nur wenige Gehminuten.",
    address: "3992 Bettmeralp, Schweiz",
    zoom: 14,
    apiKey: "",
    imageSide: "right",
    anchorId: "lage",
  }],
  ["price", "PriceCalculatorModule", "Preis-Rechner", {
    eyebrow: "PREISE",
    heading: "Preise & Verfügbarkeit",
    body: "Wählen Sie Ihre Wunschdaten und sehen Sie sofort den Gesamtpreis.",
    ...PRICES,
    anchorId: "preise",
  }],
  ["contact", "ContactFormModule", "Kontaktformular", {
    eyebrow: "BUCHUNGSANFRAGE",
    heading: "Jetzt unverbindlich anfragen",
    body: "Schreiben Sie uns, wann Sie kommen möchten. Wir melden uns persönlich bei Ihnen.",
    anchorId: "buchung",
  }],
]

const node = (type: string, displayName: string, props: Record<string, unknown>, isCanvas = false) => ({
  type: { resolvedName: type },
  isCanvas,
  props,
  displayName,
  custom: {},
  hidden: false,
  nodes: [] as string[],
  linkedNodes: {},
})

const content = JSON.parse(JSON.stringify({
  ROOT: { ...node("RootContainer", "Seite", {}, true), nodes: modules.map(([id]) => id) },
  ...Object.fromEntries(
    modules.map(([id, type, name, props]) => [id, { ...node(type, name, props), parent: "ROOT" }]),
  ),
}))

const settings = {
  siteName: "Chalet Silberdistel",
  siteSubtitle: "Ferienhaus auf der Bettmeralp",
  ...PRICES,
  maxGuests: 5,
  contactEmail: "edith70@gmx.ch",
  contactPhone: "+41 78 759 28 45",
  headerCtaLabel: "Jetzt anfragen",
  footerDescription: "Heimelige und preiswerte Unterkunft an zentraler Lage in der Aletsch Arena.",
}

async function main() {
  // Zuerst alle Bilder lesen, damit bei einer fehlenden Datei nichts geschrieben wird
  const assets = await Promise.all(
    Object.values(IMAGES).map(async ({ file, name }) => {
      const data = await readFile(path.join(SEED_DIR, file))
      const { width, height } = await sharp(data).metadata()
      return { filename: `${name}.webp`, url: `/uploads/${file}`, mimeType: "image/webp", size: data.length, width, height }
    }),
  )

  const { prisma } = await import("./lib/prisma")
  try {
    const previous = {
      pageContent: await prisma.pageContent.findUnique({ where: { locale: "de" } }),
      settings: await prisma.settings.findUnique({ where: { id: "singleton" } }),
    }
    if (previous.pageContent || previous.settings) {
      await mkdir(BACKUP_DIR, { recursive: true })
      const file = path.join(BACKUP_DIR, `startseite-${new Date().toISOString().replace(/[:.]/g, "-")}.json`)
      await writeFile(file, JSON.stringify(previous, null, 2), { mode: 0o600 })
      console.log(`Bisheriger Stand gesichert: ${file}`)
    }

    await mkdir(uploadDir(), { recursive: true })
    for (const { file } of Object.values(IMAGES)) {
      await copyFile(path.join(SEED_DIR, file), path.join(uploadDir(), file))
    }

    await prisma.pageContent.upsert({
      where: { locale: "de" },
      update: { content },
      create: { locale: "de", content },
    })
    await prisma.settings.upsert({
      where: { id: "singleton" },
      update: settings,
      create: { id: "singleton", ...settings },
    })
    for (const asset of assets) {
      const existing = await prisma.mediaAsset.findFirst({ where: { url: asset.url } })
      if (!existing) await prisma.mediaAsset.create({ data: asset })
    }
    console.log(`Startseite mit ${modules.length} Modulen und ${assets.length} Bildern gespeichert.`)
  } finally {
    await prisma.$disconnect()
  }
}

main().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
