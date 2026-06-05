import { redirect } from "next/navigation"
import Login from "@/components/patient/login"
import { verifySession } from "@/lib/session"
import { AUTH_ROLES, ROUTES } from "@/lib/constants"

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
