import Link from "next/link"
import { tenantRoutes } from "@/lib/constants"
import { requireTenantOwner } from "@/lib/tenant"
import { Button } from "@/components/ui/button"
import OwnerNav from "@/components/owner/owner-nav"

/**
 * Verwaltungsbereich der Praxis-Inhaber:in.
 * Der Guard sitzt zusätzlich in jeder Server Action (getOwnerContext), damit
 * ein direkter Action-Aufruf nicht am Layout vorbeikommt.
 */
const Layout = async ({
  children,
  params,
}: Readonly<{
  children: React.ReactNode
  params: Promise<{ slug: string }>
}>) => {
  const { slug } = await params
  const { tenant } = await requireTenantOwner(slug)
  const r = tenantRoutes(slug)

  return (
    <div className="container flex flex-col gap-8 py-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col">
          <h1 className="text-2xl font-semibold">{tenant.name}</h1>
          <span className="text-sm text-neutral-600">
            Praxisverwaltung · <code>{r.patientDashboard}</code>
          </span>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href={r.physicianDashboard}>Zum Praxis-Portal</Link>
        </Button>
      </header>

      <OwnerNav slug={slug} />

      {children}
    </div>
  )
}

export default Layout
