import { prisma } from "@/lib/prisma"
import { PricingConfigForm } from "@/components/admin/PricingConfigForm"

export default async function PricingPage() {
  const pricing = await prisma.pricingConfig.upsert({
    where: { id: "singleton" },
    update: {},
    create: { id: "singleton" },
  })

  return (
    <div className="p-8 max-w-3xl">
      <h1 className="text-3xl font-bold mb-2">Preiskonfiguration</h1>
      <p className="text-muted-foreground mb-8">
        Basispreise und Saisonpreise, die an alle aktiven Plattformen gesendet werden.
      </p>
      <PricingConfigForm initial={pricing} />
    </div>
  )
}
