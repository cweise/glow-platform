import type { Tenant } from "@/lib/types/firestore"

/**
 * Branding einer Praxis, wie es UI, E-Mails und PDF verwenden (Phase 4).
 *
 * Bewusst ein flaches, serialisierbares Objekt: Es wird im Tenant-Layout auf
 * dem Server aufgelöst und per Context an Client-Komponenten weitergereicht.
 * Dieses Modul importiert nichts Serverseitiges und ist in Client-Komponenten
 * nutzbar.
 */
export type TenantBranding = {
  slug: string
  /** Name, wie Patient:innen die Praxis sehen (branding.displayName). */
  name: string
  logoUrl: string | null
  /** Optionales Titelbild für die Begrüßung im Patienten-Dashboard. */
  heroImageUrl: string | null
  /** Primärfarbe als #RRGGBB — immer gesetzt (Fallback: Plattform-Farbe). */
  primaryColor: string
  /** Lesbare Textfarbe auf der Primärfarbe (#ffffff oder dunkel). */
  primaryForeground: string
  accentColor: string
  /** Lesbare Textfarbe auf der Akzentfarbe. */
  accentForeground: string
  contactEmail: string
  contactPhone: string | null
}

/** Name der Plattform (Absender-Zusatz, Footer, Metadaten). */
export const PLATFORM_NAME = "Glow"

/** Standardfarben = bisheriges Design (neutral-500 / neutral-50). */
export const DEFAULT_PRIMARY_COLOR = "#56728b"
export const DEFAULT_PRIMARY_FOREGROUND = "#f6f8f9"
export const DEFAULT_ACCENT_COLOR = "#56728b"
const DARK_FOREGROUND = "#202731"

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/

/** Gibt die Farbe nur zurück, wenn sie ein gültiges #RRGGBB ist. */
export const safeHexColor = (value: string | null | undefined) =>
  value && HEX_COLOR.test(value) ? value.toLowerCase() : null

const relativeLuminance = (hex: string) => {
  const channel = (offset: number) => {
    const c = parseInt(hex.slice(offset, offset + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5)
}

const contrastRatio = (a: string, b: string) => {
  const [l1, l2] = [relativeLuminance(a), relativeLuminance(b)].sort(
    (x, y) => y - x,
  )
  return (l1 + 0.05) / (l2 + 0.05)
}

/**
 * Wählt Weiß oder Dunkel als Textfarbe — je nachdem, was auf der
 * Hintergrundfarbe den höheren Kontrast hat (WCAG-Kontrastverhältnis).
 */
export const readableForeground = (background: string) =>
  contrastRatio(background, "#ffffff") >=
  contrastRatio(background, DARK_FOREGROUND)
    ? "#ffffff"
    : DARK_FOREGROUND

/** Mandanten-Dokument → Branding mit allen Fallbacks. */
export const toTenantBranding = (
  tenant: Pick<Tenant, "slug" | "name" | "branding" | "contact">,
): TenantBranding => {
  const primary = safeHexColor(tenant.branding?.primaryColor)
  const accent = safeHexColor(tenant.branding?.accentColor) ?? primary

  return {
    slug: tenant.slug,
    name: tenant.branding?.displayName?.trim() || tenant.name,
    logoUrl: tenant.branding?.logoUrl || null,
    heroImageUrl: tenant.branding?.heroImageUrl || null,
    primaryColor: primary ?? DEFAULT_PRIMARY_COLOR,
    primaryForeground: primary
      ? readableForeground(primary)
      : DEFAULT_PRIMARY_FOREGROUND,
    accentColor: accent ?? DEFAULT_ACCENT_COLOR,
    accentForeground: accent ? readableForeground(accent) : "#ffffff",
    contactEmail: tenant.contact?.email ?? "",
    contactPhone: tenant.contact?.phone || null,
  }
}

/**
 * CSS-Variablen für das Theme (siehe globals.css: --color-brand*).
 * Die Werte sind über toTenantBranding bereits auf #RRGGBB geprüft; die
 * erneute Prüfung hier verhindert CSS-Injection, falls jemand das Objekt
 * anders befüllt.
 */
export const brandingCss = (branding: TenantBranding) => {
  const vars = {
    "--brand-primary": safeHexColor(branding.primaryColor),
    "--brand-primary-foreground": safeHexColor(branding.primaryForeground),
    "--brand-accent": safeHexColor(branding.accentColor),
    "--brand-accent-foreground": safeHexColor(branding.accentForeground),
  }
  const declarations = Object.entries(vars)
    .filter(([, value]) => value)
    .map(([key, value]) => `${key}:${value}`)
    .join(";")
  return `:root{${declarations}}`
}

/** Bildformate, die E-Mail-Clients und @react-pdf zuverlässig darstellen. */
export const isRasterImageUrl = (url: string | null | undefined) => {
  if (!url) return false
  try {
    const path = decodeURIComponent(new URL(url).pathname).toLowerCase()
    return /\.(png|jpe?g)$/.test(path)
  } catch {
    return false
  }
}

/** Absender-Name für E-Mails: „Praxis X über Glow“, ohne Header-Sonderzeichen. */
export const emailSenderName = (branding: Pick<TenantBranding, "name">) => {
  const clean = branding.name.replace(/[<>"\r\n,;]/g, "").trim()
  return clean ? `${clean} über ${PLATFORM_NAME}` : PLATFORM_NAME
}

/** Absolute URL auf der Plattform (für Links in E-Mails). */
export const absoluteUrl = (path: string) =>
  `${(process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "")}${path}`

const STORAGE_HOSTS = [
  "firebasestorage.googleapis.com",
  "storage.googleapis.com",
]
const EMULATOR_HOSTS = ["localhost", "127.0.0.1"]

/**
 * Stammt die URL aus dem Branding-Ordner genau dieser Praxis im eigenen
 * Firebase-Storage-Bucket? Nur solche URLs werden gespeichert und serverseitig
 * (PDF) abgerufen — sonst könnte eine Inhaber:in den Server beliebige
 * Adressen abrufen lassen (SSRF) oder fremde Inhalte einbinden.
 */
export const isTenantBrandingAssetUrl = (url: string, tenantId: string) => {
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return false
  }
  const isEmulator =
    process.env.NODE_ENV !== "production" &&
    EMULATOR_HOSTS.includes(parsed.hostname)
  if (!isEmulator) {
    if (parsed.protocol !== "https:") return false
    if (!STORAGE_HOSTS.includes(parsed.hostname)) return false
  }
  const bucket = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
  const path = decodeURIComponent(parsed.pathname)
  return (
    !!bucket &&
    path.startsWith(`/v0/b/${bucket}/o/tenants/${tenantId}/branding/`) &&
    !path.includes("..")
  )
}
