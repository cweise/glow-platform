import { redirect } from "next/navigation"
import Link from "next/link"
import Header from "@/components/header"
import { AUTH_ROLES, tenantRoutes, PLATFORM_ROUTES } from "@/lib/constants"
import { verifySession } from "@/lib/session"
import { getTenantSlug } from "@/lib/tenant"
import { Button } from "@/components/ui/button"

const NotFound = async () => {
  const slug = await getTenantSlug()
  if (!slug) redirect(PLATFORM_ROUTES.HOME)
  const r = tenantRoutes(slug)

  const session = await verifySession()
  if (!session) {
    redirect(PLATFORM_ROUTES.PHYSICIAN_LOGIN)
  } else if (
    session.role !== AUTH_ROLES.physician &&
    session.role !== AUTH_ROLES.assistant
  ) {
    redirect(r.patientDashboard)
  }

  return (
    <>
      <Header session={session} slug={slug} />
      <main className="container flex flex-col gap-6 items-start">
        <h1 className="text-6xl font-bold mt-10">Seite nicht gefunden</h1>
        <Button asChild>
          <Link href={r.physicianDashboard}>Zurück zum Dashboard</Link>
        </Button>
      </main>
    </>
  )
}

export default NotFound
