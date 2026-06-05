import { redirect } from "next/navigation"
import Login from "@/components/physician/login"
import { verifySession } from "@/lib/session"
import { AUTH_ROLES, ROUTES } from "@/lib/constants"

export const metadata = {
  title: "Ärztin/Arzt Login - Glow Advice",
  description: "Login Seite für Ärzt*innen von Glow Advice",
}

const Page = async () => {
  const session = await verifySession()
  if (session) {
    if (
      session.role === AUTH_ROLES.physician ||
      session.role === AUTH_ROLES.assistant
    ) {
      return redirect(ROUTES.PHYSICIAN_DASHBOARD)
    } else {
      return redirect(ROUTES.PATIENT_DASHBOARD)
    }
  }

  return <Login />
}

export default Page
