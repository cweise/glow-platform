import { redirect } from "next/navigation"
import Login from "@/components/physician/login"
import { verifySession } from "@/lib/session"
import { AUTH_ROLES, PLATFORM_ROUTES, tenantRoutes } from "@/lib/constants"
import { getTenantById, isStaffRole, isTenantBookable } from "@/lib/tenant"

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
    if (session.role === AUTH_ROLES.platformAdmin) {
      return redirect(PLATFORM_ROUTES.ADMIN)
    }

    if (isStaffRole(session.role) && session.tenantId) {
      const tenant = await getTenantById(session.tenantId)
      if (tenant) {
        // Noch nicht freigeschaltete Praxen sehen nur ihren Antragsstatus.
        return redirect(
          isTenantBookable(tenant)
            ? tenantRoutes(tenant.slug).physicianDashboard
            : PLATFORM_ROUTES.TENANT_STATUS,
        )
      }
    }
    // Kein Personal / kein gültiger Mandant → zur Plattform-Startseite.
    return redirect(PLATFORM_ROUTES.HOME)
  }

  return <Login />
}

export default Page
