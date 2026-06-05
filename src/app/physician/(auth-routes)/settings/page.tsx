import { redirect } from "next/navigation"
import { firestore } from "@/lib/firebase-admin"
import { getPhysicianClient } from "@/lib/firebase-data"
import { verifySession } from "@/lib/session"
import { AUTH_ROLES, ROUTES } from "@/lib/constants"
import SettingsComponent from "@/components/physician/settings"
import { Physician } from "@/lib/types/firestore"

export const metadata = {
  title: "Einstellungen - Glow Advice",
}

const Page = async () => {
  const session = await verifySession()
  if (!session) redirect(ROUTES.PHYSICIAN_LOGIN)

  let physicians: Physician<"client">[] = []

  if (session.role === AUTH_ROLES.physician) {
    const physicianDoc = await firestore
      .collection("physicians")
      .doc(session.uid)
      .get()

    if (physicianDoc.exists) {
      physicians = [getPhysicianClient(physicianDoc)]
    }
  } else if (session.role === AUTH_ROLES.assistant) {
    const physicianDocs = await firestore.collection("physicians").get()
    physicians = physicianDocs.docs.map((doc) => getPhysicianClient(doc))
  }

  if (physicians.length === 0) {
    return <div>Keine Ärzte gefunden</div>
  }

  return (
    <SettingsComponent
      physicians={physicians}
      isAssistant={session.role === AUTH_ROLES.assistant}
    />
  )
}

export default Page
