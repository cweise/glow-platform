import { notFound } from "next/navigation"
import { auth } from "@/lib/firebase-admin"
import {
  getAssistantClient,
  getCaseClient,
  getPhysicianClient,
} from "@/lib/firebase-data"
import {
  assistantsForTenant,
  findCaseForTenant,
  physiciansForTenant,
  requireStaffTenant,
} from "@/lib/tenant"
import Case from "./case"

/**
 * Lädt einen Fall für das Personal-Portal. Der Mandant stammt aus dem
 * tenantId-Claim (siehe requireStaffTenant), Fälle anderer Praxen sind nicht
 * auffindbar.
 */
export const loadPhysicianCase = async (slug: string, id: string) => {
  const { tenant } = await requireStaffTenant(slug)

  const caseDoc = await findCaseForTenant(tenant.id, id)
  if (!caseDoc?.exists) notFound()

  const [physicianDocs, assistantDocs] = await Promise.all([
    physiciansForTenant(tenant.id).get(),
    assistantsForTenant(tenant.id).get(),
  ])

  const caseClient = getCaseClient(caseDoc)
  const physicians = physicianDocs.docs.map((doc) => getPhysicianClient(doc))
  const assistants = assistantDocs.docs.map((doc) => getAssistantClient(doc))

  return { caseClient, physicians, assistants }
}

const PhysicianCasePage = async ({
  slug,
  id,
}: {
  slug: string
  id: string
}) => {
  const { caseClient, physicians, assistants } = await loadPhysicianCase(
    slug,
    id,
  )

  const patientUser = await auth.getUser(caseClient.patient.id)

  return (
    <Case
      caseDoc={caseClient}
      patientPhone={patientUser.phoneNumber}
      physicians={physicians}
      assistants={assistants}
    />
  )
}

export default PhysicianCasePage
