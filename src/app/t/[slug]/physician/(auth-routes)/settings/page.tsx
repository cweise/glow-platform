import { AUTH_ROLES } from "@/lib/constants"
import { getPhysicianClient } from "@/lib/firebase-data"
import {
  findPhysicianForTenant,
  physiciansForTenant,
  requireStaffTenant,
} from "@/lib/tenant"
import SettingsComponent from "@/components/physician/settings"
import { Physician } from "@/lib/types/firestore"

export const metadata = {
  title: "Einstellungen - Glow Advice",
}

const Page = async ({ params }: { params: Promise<{ slug: string }> }) => {
  const { slug } = await params
  const { session, tenant } = await requireStaffTenant(slug)

  let physicians: Physician<"client">[] = []

  if (session.role === AUTH_ROLES.physician) {
    const physicianDoc = await findPhysicianForTenant(tenant.id, session.uid)
    if (physicianDoc) physicians = [getPhysicianClient(physicianDoc)]
  } else {
    // Assistenz und Inhaber:in verwalten das gesamte Team der eigenen Praxis.
    const physicianDocs = await physiciansForTenant(tenant.id).get()
    physicians = physicianDocs.docs.map((doc) => getPhysicianClient(doc))
  }

  if (physicians.length === 0) {
    return <div>Keine Ärzte gefunden</div>
  }

  return (
    <SettingsComponent
      physicians={physicians}
      isAssistant={session.role !== AUTH_ROLES.physician}
    />
  )
}

export default Page
