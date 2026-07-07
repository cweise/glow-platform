import { firestore } from "@/lib/firebase-admin"
import { getCaseClient, getPhysicianClient } from "@/lib/firebase-data"
import Cases from "@/components/physician/cases"

export const metadata = {
  title: "Ärztin/Arzt Dashboard - Glow Advice",
  description: "Ärztin/Arzt Dashboard zum Verwalten von Patientenfällen",
}

const Page = async () => {
  const [physicianDocs, casesDocs] = await Promise.all([
    firestore.collection("physicians").get(),
    firestore.collectionGroup("cases").orderBy("createdAt", "desc").get(),
  ])

  const physicians = physicianDocs.docs.map((doc) => {
    if (!doc.exists) throw new Error(`Physician ${doc.id} not found`)
    return getPhysicianClient(doc)
  })

  const cases = casesDocs.docs.map((doc) => {
    if (!doc.exists) throw new Error(`Case ${doc.id} not found`)
    return getCaseClient(doc)
  })

  return (
    <>
      <Cases cases={cases} physicians={physicians} />
    </>
  )
}

export default Page
