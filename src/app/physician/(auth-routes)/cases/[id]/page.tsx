import { notFound } from "next/navigation"
import { auth, firestore } from "@/lib/firebase-admin"
import Case from "@/components/physician/case"
import {
  getAssistantClient,
  getCaseClient,
  getPhysicianClient,
} from "@/lib/firebase-data"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const id = (await params).id
  const [caseDocs] = await Promise.all([
    firestore.collectionGroup("cases").where("id", "==", id).get(),
  ])
  const caseData = getCaseClient(caseDocs.docs[0])

  return {
    title: `Fall ${caseData.patient.name} - Glow Advice`,
    description: "Details zu Fall " + caseData.patient.name,
  }
}

const Page = async ({ params }: { params: Promise<{ id: string }> }) => {
  const id = (await params).id
  const [caseDocs, physicianDocs, assistantDocs] = await Promise.all([
    firestore.collectionGroup("cases").where("id", "==", id).get(),
    firestore.collection("physicians").get(),
    firestore.collection("assistants").get(),
  ])
  const caseDoc = caseDocs.docs[0]
  if (!caseDoc?.exists) {
    notFound()
  }

  const caseClient = getCaseClient(caseDoc)
  const physicians = physicianDocs.docs.map((doc) => {
    if (!doc.exists) throw new Error(`Physician ${doc.id} not found`)
    return getPhysicianClient(doc)
  })
  const assistants = assistantDocs.docs.map((doc) => {
    if (!doc.exists) throw new Error(`Assistant ${doc.id} not found`)
    return getAssistantClient(doc)
  })

  const patientUser = await auth.getUser(caseClient.patient.id)
  const patientPhone = patientUser.phoneNumber

  return (
    <Case
      caseDoc={caseClient}
      patientPhone={patientPhone}
      physicians={physicians}
      assistants={assistants}
    />
  )
}

export default Page
