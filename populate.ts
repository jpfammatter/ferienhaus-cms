import { config } from "dotenv"
config({ path: ".env.local" })
config({ path: ".env" })

const craftState = {
  ROOT: {
    type: { resolvedName: "RootContainer" },
    isCanvas: true,
    props: {},
    displayName: "RootContainer",
    custom: {},
    hidden: false,
    nodes: ["hero", "info", "text", "slider", "price", "contact"],
    linkedNodes: {}
  },
  hero: {
    type: { resolvedName: "HeroModule" },
    isCanvas: false,
    props: {
      backgroundImage: "https://img.destination.one/remote/.webp?url=https%3A%2F%2Fdam.destination.one%2F584763%2F6de53234d6238321346b3429a1e9cae5c12673f5cb07ee067c10178ba716efc3%2Fimg-20190128-wa0008.jpg&scale=both&mode=crop&quality=90&width=2560",
      title: "Chalet Silberdistel",
      subtitle: "Heimelige und preiswerte Unterkunft an zentraler Lage in der Aletsch Arena",
      ctaText: "Verfügbarkeit prüfen",
      ctaLink: "#buchung"
    },
    displayName: "Hero",
    custom: {},
    hidden: false,
    nodes: [],
    linkedNodes: {}
  },
  info: {
    type: { resolvedName: "InfoBoxModule" },
    isCanvas: false,
    props: {
      columns: 4,
      items: [
        { icon: "👨‍👩‍👧‍👦", title: "Familienfreundlich", text: "4 Betten, Einfamilienhaus" },
        { icon: "🚭", title: "Nichtraucherhaus", text: "Frische Luft im ganzen Haus" },
        { icon: "🎿", title: "Ski In / Ski Out", text: "Skilift direkt oberhalb, inkl. Skiraum" },
        { icon: "🏔️", title: "Panoramasicht", text: "Sicht auf die Walliser 4000er" }
      ]
    },
    displayName: "Info-Box",
    custom: {},
    hidden: false,
    nodes: [],
    linkedNodes: {}
  },
  text: {
    type: { resolvedName: "TextModule" },
    isCanvas: false,
    props: {
      text: "Atemberaubende Sicht auf die Walliser 4000er, das Matterhorn und das Wahrzeichen der Bettmeralp, die Kapelle Maria zum Schnee.<br/><br/>Die Station der Luftseilbahn ist ca. 5 Minuten entfernt. Das Chalet befindet sich unterhalb dem Restaurant Panorama, 1 Minute von der Bäckerei entfernt. Zum Dorfzentrum sind es nur wenige Gehminuten.<br/><br/><strong>Ski in/Ski out:</strong> Der Skilift ist direkt über die Strasse oberhalb des Chalets erreichbar. Haustiere sind nicht erlaubt."
    },
    displayName: "Text",
    custom: {},
    hidden: false,
    nodes: [],
    linkedNodes: {}
  },
  slider: {
    type: { resolvedName: "SliderModule" },
    isCanvas: false,
    props: {
      images: [
        "https://img.destination.one/remote/.webp?url=https%3A%2F%2Fdam.destination.one%2F584763%2F6de53234d6238321346b3429a1e9cae5c12673f5cb07ee067c10178ba716efc3%2Fimg-20190128-wa0008.jpg&scale=both&mode=crop&quality=90&width=2560",
        "https://img.destination.one/remote/.webp?url=https%3A%2F%2Fdam.destination.one%2F2942688%2Ff51f6ba9c72c65d5890ce8be1374c60c010e72ceae64407b27926da496d0dc4d%2Fimg-20190128-wa0007.jpg&scale=both&mode=crop&quality=90&width=2560",
        "https://img.destination.one/remote/.webp?url=https%3A%2F%2Fdam.destination.one%2F2942689%2F30678d0995d80cca0eae0a1dee859b5ca5c5bf355c1db290d462c858f2e2b6fd%2Fp1030808.jpg&scale=both&mode=crop&quality=90&width=2560"
      ],
      autoplay: true,
      interval: 4000
    },
    displayName: "Slider",
    custom: {},
    hidden: false,
    nodes: [],
    linkedNodes: {}
  },
  price: {
    type: { resolvedName: "PriceCalculatorModule" },
    isCanvas: false,
    props: {
      title: "Preise & Verfügbarkeit",
      pricePerNight: 105,
      cleaningFee: 80,
      extraPerPerson: 0
    },
    displayName: "Preis-Rechner",
    custom: {},
    hidden: false,
    nodes: [],
    linkedNodes: {}
  },
  contact: {
    type: { resolvedName: "ContactFormModule" },
    isCanvas: false,
    props: {
      title: "Buchungsanfrage",
      email: "edith70@gmx.ch"
    },
    displayName: "Kontaktformular",
    custom: {},
    hidden: false,
    nodes: [],
    linkedNodes: {}
  }
}

async function main() {
  const { prisma } = await import("./lib/prisma")
  await prisma.pageContent.upsert({
    where: { locale: "de" },
    update: { content: craftState },
    create: { locale: "de", content: craftState }
  })

  await prisma.settings.upsert({
    where: { id: "singleton" },
    update: {
      siteName: "Chalet Silberdistel",
      pricePerNight: 105,
      contactEmail: "edith70@gmx.ch",
      contactPhone: "+41 78 759 28 45"
    },
    create: {
      id: "singleton",
      siteName: "Chalet Silberdistel",
      pricePerNight: 105,
      contactEmail: "edith70@gmx.ch",
      contactPhone: "+41 78 759 28 45"
    }
  })

  console.log("Database successfully populated with Silberdistel data!")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    const { prisma } = await import("./lib/prisma")
    await prisma.$disconnect()
  })
