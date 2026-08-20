import Link from "next/link"
import { redirect } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  PLATFORM_ROUTES,
  TENANT_STATUS_LABELS,
  tenantRoutes,
} from "@/lib/constants"
import { verifySession } from "@/lib/session"
import { getTenantById, isStaffRole, isTenantBookable } from "@/lib/tenant"

export const metadata = {
  title: "Status Ihrer Praxis - Glow Platform",
}

const MESSAGES: Record<string, string> = {
  pending:
    "Ihr Antrag liegt uns vor und wird geprüft. Sobald wir Ihre Praxis freigeschaltet haben, erreichen Sie hier Ihr Portal.",
  rejected:
    "Ihr Antrag wurde leider abgelehnt. Bei Rückfragen melden Sie sich gerne bei uns.",
  suspended:
    "Ihre Praxis ist derzeit gesperrt. Bitte kontaktieren Sie uns, um sie wieder freizuschalten.",
}

/**
 * Statusseite für Personal einer Praxis, die (noch) nicht freigeschaltet ist.
 * Freigeschaltete Praxen werden direkt ins Portal weitergeleitet.
 */
const Page = async () => {
  const session = await verifySession()
  if (!session || !isStaffRole(session.role) || !session.tenantId) {
    redirect(PLATFORM_ROUTES.PHYSICIAN_LOGIN)
  }

  const tenant = await getTenantById(session.tenantId)
  if (!tenant) redirect(PLATFORM_ROUTES.PHYSICIAN_LOGIN)

  if (isTenantBookable(tenant)) {
    redirect(tenantRoutes(tenant.slug).physicianDashboard)
  }

  return (
    <main className="container flex max-w-prose flex-col items-start gap-4 py-10">
      <h1 className="text-3xl font-semibold">{tenant.name}</h1>
      <p className="text-muted-foreground">
        Status: <strong>{TENANT_STATUS_LABELS[tenant.status]}</strong>
      </p>
      <p className="text-muted-foreground">
        {MESSAGES[tenant.status] ??
          "Ihre Praxis ist derzeit nicht erreichbar. Bitte kontaktieren Sie uns."}
      </p>
      <Button asChild variant="outline">
        <Link href={PLATFORM_ROUTES.HOME}>Zur Startseite</Link>
      </Button>
    </main>
  )
}

export default Page
