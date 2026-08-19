import Cases from "@/components/physician/cases"
import { getCaseClient, getPhysicianClient } from "@/lib/firebase-data"
import {
  casesForTenant,
  physiciansForTenant,
  requireStaffTenant,
} from "@/lib/tenant"

export const metadata = {
  title: "Ärztin/Arzt Dashboard - Glow Advice",
  description: "Ärztin/Arzt Dashboard zum Verwalten von Patientenfällen",
}

const Page = async ({ params }: { params: Promise<{ slug: string }> }) => {
  const { slug } = await params
  const { tenant } = await requireStaffTenant(slug)

  const [physicianDocs, casesDocs] = await Promise.all([
    physiciansForTenant(tenant.id).get(),
    casesForTenant(tenant.id).orderBy("createdAt", "desc").get(),
  ])

  const physicians = physicianDocs.docs.map((doc) => getPhysicianClient(doc))
  const cases = casesDocs.docs.map((doc) => getCaseClient(doc))

  return <Cases cases={cases} physicians={physicians} />
}

export default Page
