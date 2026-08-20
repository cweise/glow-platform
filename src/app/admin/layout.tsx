import Link from "next/link"
import { PLATFORM_ROUTES } from "@/lib/constants"
import { requirePlatformAdmin } from "@/lib/tenant"
import { Button } from "@/components/ui/button"

/**
 * Plattform-Verwaltung. Der Guard sitzt zusätzlich in jeder Server Action,
 * damit ein direkter Action-Aufruf nicht am Layout vorbeikommt.
 */
const Layout = async ({ children }: Readonly<{ children: React.ReactNode }>) => {
  await requirePlatformAdmin()

  return (
    <div className="container flex flex-col gap-8 py-10">
      <header className="flex items-center justify-between gap-4">
        <Link href={PLATFORM_ROUTES.ADMIN} className="text-2xl font-semibold">
          Plattform-Verwaltung
        </Link>
        <Button asChild variant="ghost" size="sm">
          <Link href={PLATFORM_ROUTES.HOME}>Startseite</Link>
        </Button>
      </header>
      {children}
    </div>
  )
}

export default Layout
