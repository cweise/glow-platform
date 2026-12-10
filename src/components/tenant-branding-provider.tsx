"use client"

import { createContext, useContext } from "react"
import type { TenantBranding } from "@/lib/branding"

const TenantBrandingContext = createContext<TenantBranding | null>(null)

/** Stellt das Branding der aktuellen Praxis für Client-Komponenten bereit. */
export const TenantBrandingProvider: React.FC<{
  branding: TenantBranding
  children: React.ReactNode
}> = ({ branding, children }) => (
  <TenantBrandingContext.Provider value={branding}>
    {children}
  </TenantBrandingContext.Provider>
)

/**
 * Branding der Praxis, unter deren /t/{slug} die Komponente gerendert wird.
 * Wirft außerhalb des Tenant-Layouts — dort gibt es keine Praxis.
 */
export const useTenantBranding = (): TenantBranding => {
  const branding = useContext(TenantBrandingContext)
  if (!branding) {
    throw new Error("useTenantBranding außerhalb von /t/{slug} verwendet")
  }
  return branding
}

/**
 * Wie useTenantBranding, aber null außerhalb von /t/{slug} — für Komponenten,
 * die sowohl auf Plattform- als auch auf Praxis-Seiten laufen (z. B. Login).
 */
export const useOptionalTenantBranding = (): TenantBranding | null =>
  useContext(TenantBrandingContext)
