import { NextRequest, NextResponse } from "next/server"
import { TENANT_HEADERS } from "@/lib/constants"

/**
 * Tenant-Resolution über Pfad-Präfix /t/{slug}.
 *
 * Die Middleware liest den Slug aus dem Pfad und reicht ihn als internen Header
 * (x-tenant-slug) an Server-Komponenten/Server-Actions weiter (dort via
 * `getTenantContext()` / `getTenantSlug()` lesbar).
 *
 * Sicherheit: Ein von außen mitgeschickter x-tenant-slug-Header wird IMMER
 * entfernt und ausschließlich aus dem Pfad neu gesetzt — so kann ein Client den
 * Mandantenkontext nicht fälschen.
 */
const TENANT_PATH_RE = /^\/t\/([^/]+)(?:\/.*)?$/

export function middleware(req: NextRequest) {
  const requestHeaders = new Headers(req.headers)

  // Eingehenden (potenziell gefälschten) Header entfernen.
  requestHeaders.delete(TENANT_HEADERS.slug)

  const match = req.nextUrl.pathname.match(TENANT_PATH_RE)
  if (match) {
    requestHeaders.set(TENANT_HEADERS.slug, match[1])
  }

  return NextResponse.next({ request: { headers: requestHeaders } })
}

export const config = {
  // Läuft auf allen Routen außer statischen Assets, damit der Spoofing-Schutz
  // auch auf Plattform-Routen (/, /register, /admin) greift.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
}
