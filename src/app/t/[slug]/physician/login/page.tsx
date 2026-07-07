import { redirect } from "next/navigation"
import Login from "@/components/physician/login"
import { verifySession } from "@/lib/session"
import { AUTH_ROLES, tenantRoutes } from "@/lib/constants"

export const metadata = {
  title: "Ärztin/Arzt Login - Glow Advice",
  description: "Login Seite für Ärzt*innen von Glow Advice",
}

const Page = async ({
  params,
}: {
  params: Promise<{ slug: string }>
}) => {
  const { slug } = await params
  const r = tenantRoutes(slug)

  const session = await verifySession()
  if (session) {
    if (
      session.role === AUTH_ROLES.physician ||
      session.role === AUTH_ROLES.assistant
    ) {
      return redirect(r.physicianDashboard)
    } else {
      return redirect(r.patientDashboard)
    }
  }

  return <Login />
}

export default Page
