import Cases from "@/components/patient/cases"
import { getCaseClient, getPhysicianClient } from "@/lib/firebase-data"
import {
  patientCasesForTenant,
  physiciansForTenant,
  requirePatientTenant,
} from "@/lib/tenant"

export const metadata = {
  title: "Dashboard - Glow Advice",
  description: "Dashboard zum Ansehen Ihrer Fälle und Ärzte",
}

const Page = async ({ params }: { params: Promise<{ slug: string }> }) => {
  const { slug } = await params
  const { session, tenant } = await requirePatientTenant(slug)

  const [physiciansDocs, casesDocs] = await Promise.all([
    physiciansForTenant(tenant.id).get(),
    patientCasesForTenant(session.uid, tenant.id)
      .orderBy("createdAt", "desc")
      .get(),
  ])

  const casesClient = casesDocs.docs.map((doc) => getCaseClient(doc))
  const physiciansClient = physiciansDocs.docs.map((doc) =>
    getPhysicianClient(doc),
  )

  return <Cases cases={casesClient} physicians={physiciansClient} />
}

export default Page
