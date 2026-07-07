import { redirect } from "next/navigation"
import { verifySession } from "@/lib/session"
import { AUTH_ROLES, tenantRoutes } from "@/lib/constants"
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
    redirect(r.patientLogin)
  } else if (
    session.role === AUTH_ROLES.physician ||
    session.role === AUTH_ROLES.assistant
  ) {
    redirect(r.physicianDashboard)
  }

  return (
    <>
      <Header session={session} slug={slug} />
      <main>
        {children}
        {caseComponent}
      </main>
    </>
  )
}

export default Layout
