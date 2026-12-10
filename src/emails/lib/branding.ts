import {
  DEFAULT_PRIMARY_COLOR,
  DEFAULT_PRIMARY_FOREGROUND,
  TenantBranding,
} from "@/lib/branding"

/** Was die E-Mail-Vorlagen vom Praxis-Branding brauchen. */
export type EmailBranding = Pick<
  TenantBranding,
  | "name"
  | "logoUrl"
  | "primaryColor"
  | "primaryForeground"
  | "contactEmail"
  | "contactPhone"
>

/** Beispiel-Branding für die Vorschau (`pnpm email:dev`). */
export const PREVIEW_BRANDING: EmailBranding = {
  name: "Praxis Muster",
  logoUrl: null,
  primaryColor: DEFAULT_PRIMARY_COLOR,
  primaryForeground: DEFAULT_PRIMARY_FOREGROUND,
  contactEmail: "kontakt@praxis-muster.de",
  contactPhone: "0123 456789",
}

/** Inline-Stil für den Haupt-Button in Praxisfarbe. */
export const brandButtonStyle = (branding: EmailBranding) => ({
  backgroundColor: branding.primaryColor,
  color: branding.primaryForeground,
})
