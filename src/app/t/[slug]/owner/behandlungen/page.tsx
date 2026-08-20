import TreatmentsForm from "@/components/owner/treatments-form"
import { ANAMNESIS } from "@/lib/constants"
import { requireTenantOwner } from "@/lib/tenant"

export const metadata = {
  title: "Behandlungen - Glow Advice",
}

const Page = async ({ params }: { params: Promise<{ slug: string }> }) => {
  const { slug } = await params
  const { tenant } = await requireTenantOwner(slug)

  // Ohne gepflegte Auswahl gilt: die Praxis bietet alles an.
  const selected =
    (tenant.supportedTreatments as Record<string, boolean> | undefined) ??
    Object.fromEntries(Object.keys(ANAMNESIS.step1).map((key) => [key, true]))

  return (
    <main className="flex flex-col gap-6">
      <TreatmentsForm selected={selected} />
    </main>
  )
}

export default Page
