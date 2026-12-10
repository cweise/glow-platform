import { cache } from "react"
import { notFound } from "next/navigation"
import { getTenantBySlug } from "@/lib/tenant"
import { brandingCss, toTenantBranding } from "@/lib/branding"
import { TenantBrandingProvider } from "@/components/tenant-branding-provider"
import type { Metadata } from "next"

// Layout und generateMetadata laden denselben Mandanten — einmal pro Request.
const loadTenant = cache(getTenantBySlug)

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> => {
  const { slug } = await params
  const tenant = await loadTenant(slug)
  if (!tenant) return {}
  const { name } = toTenantBranding(tenant)
  return {
    title: { template: `%s - ${name}`, default: name },
    description: `Online-Erstberatung bei ${name}`,
  }
}

/**
 * Mandanten-Layout: löst die Praxis anhand des Slugs auf und zeigt 404, wenn
 * kein Mandant existiert. Alle Patienten- und Personal-Routen liegen darunter.
 *
 * Phase 4: Das Branding der Praxis wird hier einmal aufgelöst und
 * - als CSS-Variablen (--brand-*) auf :root gesetzt — Buttons, Stepper usw.
 *   übernehmen so die Praxisfarben, auch in Dialogen (Portals),
 * - per Context an Client-Komponenten weitergegeben (Logo, Name, Kontakt).
 */
const TenantLayout = async ({
  children,
  params,
}: Readonly<{
  children: React.ReactNode
  params: Promise<{ slug: string }>
}>) => {
  const { slug } = await params
  const tenant = await loadTenant(slug)
  if (!tenant) notFound()

  const branding = toTenantBranding(tenant)

  return (
    <TenantBrandingProvider branding={branding}>
      <style>{brandingCss(branding)}</style>
      {children}
    </TenantBrandingProvider>
  )
}

export default TenantLayout
