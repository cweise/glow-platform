import { notFound } from "next/navigation"
import Cases from "@/components/patient/cases"
import { firestore } from "@/lib/firebase-admin"
import { getCaseClient, getPhysicianClient } from "@/lib/firebase-data"
import { verifySession } from "@/lib/session"

export const metadata = {
  title: "Dashboard - Glow Advice",
  description: "Dashboard zum Ansehen Ihrer Fälle und Ärzte",
}

const Page = async () => {
  const session = await verifySession()
  if (!session) return notFound()

  const [physiciansDocs, casesDocs] = await Promise.all([
    firestore.collection("physicians").get(),
    firestore
      .collection("patients")
      .doc(session.uid)
      .collection("cases")
      .orderBy("createdAt", "desc")
      .get(),
  ])

  const casesClient = casesDocs.docs.map((doc) => {
    return getCaseClient(doc)
  })
  const physiciansClient = physiciansDocs.docs.map((doc) => {
    return getPhysicianClient(doc)
  })

  return <Cases cases={casesClient} physicians={physiciansClient} />
}

export default Page
