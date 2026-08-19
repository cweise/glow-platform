import { redirect } from "next/navigation"
import Login from "@/components/patient/login"
import { verifySession } from "@/lib/session"
import { AUTH_ROLES } from "@/lib/constants"

export const metadata = {
  title: "Login - Glow Platform",
  description: "Zentraler Login für Patient:innen",
}

/**
 * Zentraler Patienten-Login (praxisunabhängig).
 * Nach der Anmeldung wählt der/die Patient:in die Praxis unter /select-practice.
 * Alternativ kann direkt über /t/{praxis}/login eingestiegen werden (dann ist
 * die Praxis bereits bekannt).
 */
const Page = async () => {
  const session = await verifySession()
  if (session) {
    const isStaff =
      session.role === AUTH_ROLES.physician ||
      session.role === AUTH_ROLES.assistant
    // Personal gehört nicht hierher → zum Personal-Login (routet per Claim).
    if (isStaff) return redirect("/physician/login")
    // Patient:in → Praxis auswählen.
    return redirect("/select-practice")
  }

  return <Login />
}

export default Page
