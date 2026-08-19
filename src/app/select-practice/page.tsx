import Link from "next/link"
import { redirect } from "next/navigation"
import { verifySession } from "@/lib/session"
import { getActiveTenants } from "@/lib/tenant"
import { tenantPath, PLATFORM_ROUTES } from "@/lib/constants"
import { Button } from "@/components/ui/button"

export const metadata = {
  title: "Praxis wählen - Glow Platform",
}

/**
 * Praxisauswahl nach dem zentralen Patienten-Login.
 * Führt in den Patienten-Bereich der gewählten Praxis (/t/{slug}).
 */
const Page = async () => {
  const session = await verifySession()
  if (!session) return redirect(PLATFORM_ROUTES.PATIENT_LOGIN)

  const tenants = await getActiveTenants()

  return (
    <main className="container flex flex-col items-start gap-6">
      <h1 className="mt-10 text-3xl font-semibold">Praxis wählen</h1>
      {tenants.length === 0 ? (
        <p className="text-muted-foreground">
          Aktuell sind keine Praxen verfügbar.
        </p>
      ) : (
        <ul className="flex w-full max-w-md flex-col gap-3">
          {tenants.map((tenant) => (
            <li key={tenant.id}>
              <Button
                asChild
                variant="outline"
                className="w-full justify-start"
              >
                <Link href={tenantPath(tenant.slug)}>
                  {tenant.branding?.displayName || tenant.name}
                </Link>
              </Button>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

export default Page
