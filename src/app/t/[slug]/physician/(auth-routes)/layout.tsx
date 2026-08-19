import { redirect } from "next/navigation"
import { verifySession } from "@/lib/session"
import { AUTH_ROLES, tenantRoutes } from "@/lib/constants"
import { firestore } from "@/lib/firebase-admin"
import { getAssistantClient, getPhysicianClient } from "@/lib/firebase-data"
import Header from "@/components/header"

const Layout = async ({
  children,
  case: caseComponent,
  params,
}: Readonly<{
  children: React.ReactNode
  case: React.ReactNode
  params: Promise<{ slug: string }>
}>) => {
  const { slug } = await params
  const r = tenantRoutes(slug)

  const session = await verifySession()
  if (!session) {
    redirect("/physician/login")
  } else if (
    session.role !== AUTH_ROLES.physician &&
    session.role !== AUTH_ROLES.assistant
  ) {
    redirect(r.patientDashboard)
  }

  let user
  if (session.role === AUTH_ROLES.physician) {
    const physicianDoc = await firestore
      .collection("physicians")
      .doc(session.uid)
      .get()
    if (physicianDoc.exists) {
      user = getPhysicianClient(physicianDoc)
    }
  } else if (session.role === AUTH_ROLES.assistant) {
    const assistantDoc = await firestore
      .collection("assistants")
      .doc(session.uid)
      .get()
    if (assistantDoc.exists) {
      user = getAssistantClient(assistantDoc)
    }
  }

  return (
    <>
      <Header session={session} user={user} slug={slug} />
      <main className="flex flex-col gap-9 md:gap-10 xl:gap-11">
        {children}
        {caseComponent}
      </main>
    </>
  )
}

export default Layout
