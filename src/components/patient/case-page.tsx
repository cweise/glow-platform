import { notFound } from "next/navigation"
import { getCaseClient, getPhysicianClient } from "@/lib/firebase-data"
import {
  findPatientCaseForTenant,
  findPhysicianForTenant,
  requirePatientTenant,
} from "@/lib/tenant"
import Case from "./case"

/**
 * Lädt einen Patientenfall im Kontext genau einer Praxis.
 * Fälle anderer Praxen sind unter /t/{slug} nicht sichtbar — auch dann nicht,
 * wenn dieselbe Patientin/derselbe Patient sie bei einer anderen Praxis
 * angelegt hat.
 */
export const loadPatientCase = async (slug: string, id: string) => {
  const { session, tenant } = await requirePatientTenant(slug)

  const caseDoc = await findPatientCaseForTenant(session.uid, tenant.id, id)
  if (!caseDoc) notFound()

  const caseClient = getCaseClient(caseDoc)

  const physicianDoc = caseClient.answer
    ? await findPhysicianForTenant(tenant.id, caseClient.assignedPhysician)
    : null
  const physician = physicianDoc ? getPhysicianClient(physicianDoc) : undefined

  return { caseClient, physician }
}

const PatientCasePage = async ({ slug, id }: { slug: string; id: string }) => {
  const { caseClient, physician } = await loadPatientCase(slug, id)

  return <Case doc={caseClient} physician={physician} />
}

export default PatientCasePage
