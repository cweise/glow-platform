import { redirect } from "next/navigation"
import RegistrationForm from "@/components/register/registration-form"
import { verifySession } from "@/lib/session"
import { PLATFORM_ROUTES } from "@/lib/constants"
import { isStaffRole } from "@/lib/tenant"

export const metadata = {
  title: "Praxis registrieren - Glow Platform",
  description: "Registrieren Sie Ihre Praxis auf der Glow Platform",
}

const Page = async () => {
  const session = await verifySession()
  // Wer schon zu einer Praxis gehört, registriert keine zweite.
  if (session && isStaffRole(session.role)) {
    redirect(PLATFORM_ROUTES.PHYSICIAN_LOGIN)
  }

  return (
    <main className="container flex flex-col items-start py-10">
      <RegistrationForm />
    </main>
  )
}

export default Page
