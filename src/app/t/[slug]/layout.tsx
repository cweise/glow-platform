import { notFound } from "next/navigation"
import { getTenantBySlug } from "@/lib/tenant"

/**
 * Mandanten-Layout: löst die Praxis anhand des Slugs auf und zeigt 404, wenn
 * kein Mandant existiert. Alle Patienten- und Personal-Routen liegen darunter.
 *
 * Die Middleware hat den Slug bereits als x-tenant-slug-Header gesetzt, sodass
 * Server-Komponenten/Actions ihn zusätzlich über getTenantContext() lesen
 * können.
 */
const TenantLayout = async ({
  children,
  params,
}: Readonly<{
  children: React.ReactNode
  params: Promise<{ slug: string }>
}>) => {
  const { slug } = await params
  const tenant = await getTenantBySlug(slug)
  if (!tenant) notFound()

  return <>{children}</>
}

export default TenantLayout
