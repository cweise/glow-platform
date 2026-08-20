export const ROUTES = {
  PHYSICIAN_LOGIN: "/physician/login",
  PHYSICIAN_DASHBOARD: "/physician",
  PHYSICIAN_CASES: "/physician/cases",
  PATIENT_DASHBOARD: "/",
  PATIENT_LOGIN: "/login",
  PATIENT_FORM: "/form",
  PATIENT_CASES: "/cases",
  /** Verwaltungsbereich der Praxis-Inhaber:in. */
  OWNER: "/owner",
}

export const AUTH_ROLES = {
  physician: "physician",
  assistant: "assistant",
  // SaaS-Umbau:
  /** Plattform-Betreiber — verwaltet alle Mandanten. */
  platformAdmin: "platform_admin",
  /** Inhaber:in einer Praxis — verwaltet Branding, Team, Abo. */
  tenantOwner: "tenant_owner",
}

/**
 * Plattform-Routen (mandantenunabhängig).
 * Die Logins liegen bewusst außerhalb von /t/{slug}: Personal wird nach der
 * Anmeldung per tenantId-Claim in die eigene Praxis geroutet.
 */
export const PLATFORM_ROUTES = {
  HOME: "/",
  PATIENT_LOGIN: "/login",
  PHYSICIAN_LOGIN: "/physician/login",
  SELECT_PRACTICE: "/select-practice",
  /** Selbstregistrierung einer Praxis. */
  REGISTER: "/register",
  /** Statusseite für Praxen, die noch nicht freigeschaltet sind. */
  TENANT_STATUS: "/praxis-status",
  /** Plattform-Verwaltung (nur platform_admin). */
  ADMIN: "/admin",
}

/**
 * Slugs, die nicht als Praxis-Adresse vergeben werden dürfen — teils weil sie
 * mit Plattform-Routen kollidieren, teils weil sie irreführend wären.
 */
export const RESERVED_TENANT_SLUGS = [
  "admin",
  "api",
  "glow",
  "glow-advice",
  "glow-platform",
  "login",
  "logout",
  "physician",
  "praxis",
  "praxis-status",
  "register",
  "select-practice",
  "support",
  "t",
]

/** Anzeigetexte der Praxis-Status (siehe TenantStatus). */
export const TENANT_STATUS_LABELS = {
  pending: "Wartet auf Freischaltung",
  trial: "Testphase",
  active: "Aktiv",
  suspended: "Gesperrt",
  rejected: "Abgelehnt",
}

/** URL-Präfix für mandantengebundene Routen: /t/{slug}/... */
export const TENANT_PATH_PREFIX = "/t"

/** HTTP-Header, über den die Middleware den erkannten Mandanten weiterreicht. */
export const TENANT_HEADERS = {
  slug: "x-tenant-slug",
}

/** Baut einen mandantengebundenen Pfad: tenantPath("praxis-x", "/form"). */
export const tenantPath = (slug: string, path = "/") =>
  `${TENANT_PATH_PREFIX}/${slug}${path === "/" ? "" : path}`

/**
 * Absolute, mandantengebundene Routen für einen Slug.
 * Server-Komponenten holen den Slug aus `params`, Client-Komponenten aus
 * `useParams()`. Die Werte in ROUTES sind die tenant-relativen Segmente.
 */
export const tenantRoutes = (slug: string) => ({
  patientDashboard: tenantPath(slug, ROUTES.PATIENT_DASHBOARD),
  patientLogin: tenantPath(slug, ROUTES.PATIENT_LOGIN),
  patientForm: tenantPath(slug, ROUTES.PATIENT_FORM),
  patientCases: tenantPath(slug, ROUTES.PATIENT_CASES),
  physicianDashboard: tenantPath(slug, ROUTES.PHYSICIAN_DASHBOARD),
  physicianLogin: tenantPath(slug, ROUTES.PHYSICIAN_LOGIN),
  physicianCases: tenantPath(slug, ROUTES.PHYSICIAN_CASES),
  physicianSettings: tenantPath(slug, `${ROUTES.PHYSICIAN_DASHBOARD}/settings`),
  owner: tenantPath(slug, ROUTES.OWNER),
  ownerTreatments: tenantPath(slug, `${ROUTES.OWNER}/behandlungen`),
  ownerTeam: tenantPath(slug, `${ROUTES.OWNER}/team`),
})

export type TenantRoutes = ReturnType<typeof tenantRoutes>

export const ANAMNESIS = {
  step1: {
    cosmeticProductsWithConsultation: "Kosmetikprodukte mit Beratung",
    cosmeticSkinStructureImprovement:
      "Kosmetische Hautstrukturverbesserung (z.B. HydraFacial, Aerojet, Microneedling, Clear and brilliant Laser, HydraBrilliant Laser)",
    skinStructureImprovementAndTherapy:
      "Hautstrukturverbesserung und Therapie oberflächlicher Falten (z.B. Radiofrequenz-Mikroneedling Potenza, Fraktionierter CO2 Laser)",
    ablativeLaser:
      "Ablative Laser / CO2 oder Erbium zur Entfernung von Alterswarzen oder ähnlichem",
    laserForSkinImprovement:
      "Laser zur Verbesserung des Hautbildes / Entfernung von Rötungen, Pigmentflecken",
    injectableBio:
      "Injektionsbehandlung mit Biostimulator (z.B. Sculptra®, HArmonyCa™)",
    injectableBotox: "Behandlung kleiner Falten mit Botox",
    injectableHyaluron: "Injektionsbehandlung mit Hyaluronfillern",
    skinRefreshment: "Hauterfrischung mit Polynukleotiden (PolyPhil) oder PRP",
    eyelidTightening: "Lidstraffung",
    lipolysisDoubleChin: "Lipolyse bei Hängebäckchen/Doppelkinn",
    lipolysisContouring: "Konturierung von Bauch/Hüfte mittels Lipolyse",
  },
  step3: {
    rheuma: "Rheuma",
    autoimmuneDiseases: "Autoimmune Erkrankungen",
    pregnancyOrBreastfeeding: "Schwangerschaft / Stillzeit",
    thyroidDiseases: "Schilddrüsenerkrankungen",
    coagulationDisorders: "Gerinnungsstörungen",
    diabetes: "Diabetes",
    bloodThinning: "Einnahme von blutverdünnenden Medikamenten",
    allergies: "Allergien (z.B Wespengift, Sojaprotein)",
  },
}
