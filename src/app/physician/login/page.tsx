import { redirect } from "next/navigation"
import Login from "@/components/physician/login"
import { verifySession } from "@/lib/session"
import { AUTH_ROLES, tenantRoutes, PLATFORM_ROUTES } from "@/lib/constants"
import { getTenantById } from "@/lib/tenant"

export const metadata = {
  title: "Personal-Login - Glow Platform",
  description: "Zentraler Login für Ärzt:innen und Assistenz aller Praxen",
}

/**
 * Zentraler Personal-Login für alle Praxen.
 * Nach erfolgreicher Anmeldung wird anhand des tenantId-Claims automatisch ins
 * Portal der eigenen Praxis geleitet — es gibt keinen praxis-spezifischen
 * Personal-Login mehr.
 */
const Page = async () => {
  const session = await verifySession()
  if (session) {
    const isStaff =
      session.role === AUTH_ROLES.physician ||
      session.role === AUTH_ROLES.assistant

    if (isStaff && session.tenantId) {
      const tenant = await getTenantById(session.tenantId)
      if (tenant) {
        return redirect(tenantRoutes(tenant.slug).physicianDashboard)
      }
    }
    // Kein Personal / kein gültiger Mandant → zur Plattform-Startseite.
    return redirect(PLATFORM_ROUTES.HOME)
  }

  return <Login />
}

export default Page
