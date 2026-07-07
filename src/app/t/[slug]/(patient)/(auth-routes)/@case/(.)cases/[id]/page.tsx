import { notFound } from "next/navigation"
import { firestore } from "@/lib/firebase-admin"
import Case from "@/components/patient/case"
import { getCaseClient, getPhysicianClient } from "@/lib/firebase-data"
import { verifySession } from "@/lib/session"

const Page = async ({ params }: { params: Promise<{ id: string }> }) => {
  const session = await verifySession()
  if (!session) return notFound()

  const id = (await params).id
  const [caseDoc] = await Promise.all([
    firestore
      .collection("patients")
      .doc(session.uid)
      .collection("cases")
      .doc(id)
      .get(),
  ])

  if (!caseDoc.exists) {
    notFound()
  }

  const caseClient = getCaseClient(caseDoc)

  const physicianDoc = caseClient.answer
    ? await firestore
        .collection("physicians")
        .doc(caseClient.assignedPhysician)
        .get()
    : undefined
  const physician = physicianDoc ? getPhysicianClient(physicianDoc) : undefined

  return <Case doc={caseClient} physician={physician} />
}

export default Page
