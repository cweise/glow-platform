import { redirect } from "next/navigation"
import { verifySession } from "@/lib/session"
import { AUTH_ROLES, ROUTES } from "@/lib/constants"
import Header from "@/components/header"

const Layout = async ({
  children,
  case: caseComponent,
}: Readonly<{
  children: React.ReactNode
  case: React.ReactNode
}>) => {
  const session = await verifySession()
  if (!session) {
    redirect(ROUTES.PATIENT_LOGIN)
  } else if (
    session.role === AUTH_ROLES.physician ||
    session.role === AUTH_ROLES.assistant
  ) {
    redirect(ROUTES.PHYSICIAN_DASHBOARD)
  }

  return (
    <>
      <Header session={session} />
      <main>
        {children}
        {caseComponent}
      </main>
    </>
  )
}

export default Layout
