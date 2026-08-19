import { redirect } from "next/navigation"
import Login from "@/components/patient/login"
import { verifySession } from "@/lib/session"
import { AUTH_ROLES, tenantRoutes, PLATFORM_ROUTES } from "@/lib/constants"

const Page = async ({ params }: { params: Promise<{ slug: string }> }) => {
  const { slug } = await params
  const r = tenantRoutes(slug)

  const session = await verifySession()
  if (session) {
    if (
      session.role === AUTH_ROLES.physician ||
      session.role === AUTH_ROLES.assistant
    ) {
      // Personal gehört nicht in den Patienten-Login → zentraler Personal-Login.
      return redirect(PLATFORM_ROUTES.PHYSICIAN_LOGIN)
    } else {
      return redirect(r.patientDashboard)
    }
  }
  return <Login />
}

export default Page
