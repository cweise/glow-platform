import Process from "@/components/process"
import { getPhysicianClient } from "@/lib/firebase-data"
import {
  availablePhysiciansForTenant,
  requirePatientTenant,
} from "@/lib/tenant"

export const metadata = {
  title: "Anamnese - Glow Advice",
  description: "Anamneseformular für Patienten",
}

const Page = async ({ params }: { params: Promise<{ slug: string }> }) => {
  const { slug } = await params
  const { session, tenant } = await requirePatientTenant(slug)

  const physicianDocs = await availablePhysiciansForTenant(tenant.id).get()
  const physicians = physicianDocs.docs.map((doc) => getPhysicianClient(doc))

  return (
    <Process
      session={session}
      physicians={physicians}
      tenantId={tenant.id}
      offeredTreatments={
        tenant.supportedTreatments as Record<string, boolean> | undefined
      }
    />
  )
}

export default Page
