// Hinweis: Dieses Modul ist serverseitig (importiert firebase-admin & next/headers)
// und darf nicht in Client-Komponenten importiert werden.
import { headers } from "next/headers"
import { notFound, redirect } from "next/navigation"
import { Timestamp } from "firebase-admin/firestore"
import { firestore } from "@/lib/firebase-admin"
import {
  AUTH_ROLES,
  PLATFORM_ROUTES,
  TENANT_HEADERS,
  tenantRoutes,
} from "@/lib/constants"
import { Session, verifySession } from "@/lib/session"
import {
  BOOKABLE_TENANT_STATUS,
  PatientTenant,
  Tenant,
  TenantStatus,
} from "@/lib/types/firestore"

/**
 * Tenant-Resolution und zentrale, mandantengebundene Firestore-Zugriffe.
 *
 * WICHTIGE KONVENTION (Shared-Collections-Modell):
 * Alle Lese-/Schreibzugriffe auf mandantengebundene Daten (physicians,
 * assistants, cases) MÜSSEN über die Helper in dieser Datei laufen, damit der
 * `tenantId`-Filter niemals vergessen wird. Direkte `firestore.collection(...)`-
 * Aufrufe für diese Collections sind zu vermeiden. Die Firestore-Rules bilden
 * die zweite Verteidigungslinie.
 */

const TENANTS = "tenants"
const PHYSICIANS = "physicians"
const ASSISTANTS = "assistants"
const PATIENTS = "patients"
const CASES = "cases"
const PATIENT_TENANTS = "patientTenants"

const tenantFromDoc = (
  doc: FirebaseFirestore.DocumentSnapshot,
): Tenant | null => {
  if (!doc.exists) return null
  return { ...(doc.data() as Omit<Tenant, "id">), id: doc.id } as Tenant
}

/** Lädt einen Mandanten anhand seines URL-Slugs (/t/{slug}). */
export const getTenantBySlug = async (slug: string): Promise<Tenant | null> => {
  const snap = await firestore
    .collection(TENANTS)
    .where("slug", "==", slug)
    .limit(1)
    .get()
  if (snap.empty) return null
  return tenantFromDoc(snap.docs[0])
}

/** Lädt einen Mandanten anhand seiner ID. */
export const getTenantById = async (id: string): Promise<Tenant | null> => {
  const doc = await firestore.collection(TENANTS).doc(id).get()
  return tenantFromDoc(doc)
}

/** Alle buchbaren Mandanten (trial/active) — z. B. für die Praxisauswahl. */
export const getActiveTenants = async (): Promise<Tenant[]> => {
  const snap = await firestore
    .collection(TENANTS)
    .where("status", "in", BOOKABLE_TENANT_STATUS)
    .get()
  return snap.docs.map(
    (doc) => ({ ...(doc.data() as Omit<Tenant, "id">), id: doc.id }) as Tenant,
  )
}

/** Alle Mandanten, neueste zuerst — für die Plattform-Verwaltung. */
export const getAllTenants = async (): Promise<Tenant[]> => {
  const snap = await firestore
    .collection(TENANTS)
    .orderBy("createdAt", "desc")
    .get()
  return snap.docs.map(
    (doc) => ({ ...(doc.data() as Omit<Tenant, "id">), id: doc.id }) as Tenant,
  )
}

/** Ist ein Slug noch frei? (Vergleich case-insensitive über kleingeschriebene Slugs.) */
export const isTenantSlugAvailable = async (slug: string): Promise<boolean> => {
  const snap = await firestore
    .collection(TENANTS)
    .where("slug", "==", slug)
    .limit(1)
    .get()
  return snap.empty
}

/** Erreichbar für Patient:innen? Nur freigeschaltete Praxen (trial/active). */
export const isTenantBookable = (tenant: Tenant) =>
  BOOKABLE_TENANT_STATUS.includes(tenant.status)

/** Liest den von der Middleware gesetzten Tenant-Slug (x-tenant-slug). */
export const getTenantSlug = async (): Promise<string | null> => {
  const headerStore = await headers()
  return headerStore.get(TENANT_HEADERS.slug)
}

/**
 * Ermittelt den aktuellen Mandanten aus dem von der Middleware gesetzten
 * Header (x-tenant-slug). Nur in Server-Komponenten/Server-Actions nutzbar.
 * Gibt null zurück, wenn kein/ein unbekannter Mandant vorliegt.
 */
export const getTenantContext = async (): Promise<Tenant | null> => {
  const slug = await getTenantSlug()
  if (!slug) return null
  return getTenantBySlug(slug)
}

/**
 * Wie getTenantContext, wirft aber, wenn kein Mandant aufgelöst werden kann.
 * Für Routen unterhalb von /t/{slug}, die zwingend einen Mandanten brauchen.
 */
export const requireTenantContext = async (): Promise<Tenant> => {
  const tenant = await getTenantContext()
  if (!tenant) {
    throw new Error("Kein Mandant im Request-Kontext aufgelöst")
  }
  return tenant
}

// ---------------------------------------------------------------------------
// Zugriffs-Gates
// ---------------------------------------------------------------------------

export const isStaffRole = (role?: string) =>
  role === AUTH_ROLES.physician ||
  role === AUTH_ROLES.assistant ||
  role === AUTH_ROLES.tenantOwner

/**
 * Gate für Personal-Routen unter /t/{slug}/physician.
 *
 * Der Mandant wird IMMER aus dem `tenantId`-Custom-Claim aufgelöst, nie aus dem
 * Pfad. Der Pfad-Slug muss dazu passen — sonst 404. Dadurch kann Personal einer
 * Praxis die URL einer fremden Praxis aufrufen, ohne deren Daten zu sehen.
 */
export const requireStaffTenant = async (
  slug: string,
): Promise<{ session: Session; tenant: Tenant }> => {
  const session = await verifySession()
  if (!session || !isStaffRole(session.role)) {
    redirect(PLATFORM_ROUTES.PHYSICIAN_LOGIN)
  }
  if (!session.tenantId) {
    redirect(PLATFORM_ROUTES.PHYSICIAN_LOGIN)
  }

  const tenant = await getTenantById(session.tenantId)
  if (!tenant) {
    redirect(PLATFORM_ROUTES.PHYSICIAN_LOGIN)
  }
  // Fremde Praxis in der URL → existiert für diese Person nicht.
  if (tenant.slug !== slug) notFound()

  // Noch nicht freigeschaltet oder gesperrt → Statusseite statt Portal.
  if (!isTenantBookable(tenant)) {
    redirect(PLATFORM_ROUTES.TENANT_STATUS)
  }

  return { session, tenant }
}

/**
 * Gate für Patienten-Routen unter /t/{slug}.
 * Patient:innen sind praxisübergreifend (kein tenantId-Claim), der Mandant
 * kommt daher aus dem Pfad — der Zugriff auf Fälle wird zusätzlich über das
 * `tenantId`-Feld am Fall geprüft.
 */
export const requirePatientTenant = async (
  slug: string,
): Promise<{ session: Session; tenant: Tenant }> => {
  const tenant = await getTenantBySlug(slug)
  // Nicht freigeschaltete Praxen existieren für Patient:innen nicht.
  if (!tenant || !isTenantBookable(tenant)) notFound()

  const session = await verifySession()
  if (!session) {
    // Die Praxis ist bekannt → direkt in deren Patienten-Login.
    redirect(tenantRoutes(slug).patientLogin)
  }
  if (isStaffRole(session.role)) {
    redirect(PLATFORM_ROUTES.PHYSICIAN_LOGIN)
  }

  return { session, tenant }
}

/**
 * Gate für die Plattform-Verwaltung. Nur `platform_admin` — die Rolle hat
 * bewusst keinen tenantId-Claim und ist an keine Praxis gebunden.
 */
export const requirePlatformAdmin = async (): Promise<Session> => {
  const session = await verifySession()
  if (!session || session.role !== AUTH_ROLES.platformAdmin) {
    redirect(PLATFORM_ROUTES.PHYSICIAN_LOGIN)
  }
  return session
}

/**
 * Gate für den Verwaltungsbereich einer Praxis (/t/{slug}/owner).
 * Nur `tenant_owner` — Ärzt:innen und Assistenz haben dort nichts zu suchen.
 */
export const requireTenantOwner = async (
  slug: string,
): Promise<{ session: Session; tenant: Tenant }> => {
  const { session, tenant } = await requireStaffTenant(slug)
  if (session.role !== AUTH_ROLES.tenantOwner) notFound()
  return { session, tenant }
}

/**
 * Owner-Kontext für Server Actions (ohne Slug, direkt aus dem Claim).
 * Gibt null zurück, statt umzuleiten — Actions antworten mit einem Fehler.
 */
export const getOwnerContext = async (): Promise<{
  session: Session
  tenant: Tenant
} | null> => {
  const session = await verifySession()
  if (
    !session ||
    session.role !== AUTH_ROLES.tenantOwner ||
    !session.tenantId
  ) {
    return null
  }

  const tenant = await getTenantById(session.tenantId)
  if (!tenant || !isTenantBookable(tenant)) return null

  return { session, tenant }
}

/** Schreibt Teile des Mandanten-Dokuments (nur aus dem Owner-Bereich heraus). */
export const updateTenant = async (
  tenantId: string,
  data: Partial<Omit<Tenant, "id" | "status" | "owner" | "createdAt">>,
) => {
  await firestore.collection(TENANTS).doc(tenantId).update(data)
}

/** Setzt den Status einer Praxis (nur über die Plattform-Verwaltung). */
export const setTenantStatus = async (
  tenantId: string,
  status: TenantStatus,
) => {
  await firestore
    .collection(TENANTS)
    .doc(tenantId)
    .update({
      status,
      statusUpdatedAt: Timestamp.fromDate(new Date()),
    })
}

// ---------------------------------------------------------------------------
// Zentrale, mandantengebundene Query-Builder (Admin SDK).
// Diese kapseln den tenantId-Filter. Pages/Actions greifen ausschließlich
// hierüber auf mandantengebundene Daten zu.
// ---------------------------------------------------------------------------

/** Alle Fälle eines Mandanten (über die cases-Subcollections hinweg). */
export const casesForTenant = (tenantId: string) =>
  firestore.collectionGroup(CASES).where("tenantId", "==", tenantId)

/** Fälle einer/eines Patient:in bei genau einer Praxis. */
export const patientCasesForTenant = (patientId: string, tenantId: string) =>
  firestore
    .collection(PATIENTS)
    .doc(patientId)
    .collection(CASES)
    .where("tenantId", "==", tenantId)

/** Alle Ärzt:innen eines Mandanten. */
export const physiciansForTenant = (tenantId: string) =>
  firestore.collection(PHYSICIANS).where("tenantId", "==", tenantId)

/** Verfügbare Ärzt:innen eines Mandanten. */
export const availablePhysiciansForTenant = (tenantId: string) =>
  physiciansForTenant(tenantId).where("available", "==", true)

/** Alle Assistent:innen eines Mandanten. */
export const assistantsForTenant = (tenantId: string) =>
  firestore.collection(ASSISTANTS).where("tenantId", "==", tenantId)

/**
 * Einzelnen Fall eines Mandanten anhand der fachlichen Fall-ID laden.
 * Gibt null zurück, wenn der Fall nicht existiert ODER zu einer anderen Praxis
 * gehört — Aufrufer müssen nicht zwischen beidem unterscheiden.
 */
export const findCaseForTenant = async (tenantId: string, caseId: string) => {
  const snap = await casesForTenant(tenantId)
    .where("id", "==", caseId)
    .limit(1)
    .get()
  return snap.docs[0] ?? null
}

/**
 * Einzelnen Fall einer/eines Patient:in bei einer bestimmten Praxis laden.
 * Gibt null zurück, wenn der Fall zu einer anderen Praxis gehört.
 */
export const findPatientCaseForTenant = async (
  patientId: string,
  tenantId: string,
  caseId: string,
) => {
  const doc = await firestore
    .collection(PATIENTS)
    .doc(patientId)
    .collection(CASES)
    .doc(caseId)
    .get()
  if (!doc.exists || doc.data()?.tenantId !== tenantId) return null
  return doc
}

/** Einzelne:n Ärzt:in eines Mandanten laden (null bei fremdem Mandanten). */
export const findPhysicianForTenant = async (
  tenantId: string,
  physicianId: string,
) => {
  const doc = await firestore.collection(PHYSICIANS).doc(physicianId).get()
  if (!doc.exists || doc.data()?.tenantId !== tenantId) return null
  return doc
}

/** Einzelne:n Assistent:in eines Mandanten laden (null bei fremdem Mandanten). */
export const findAssistantForTenant = async (
  tenantId: string,
  assistantId: string,
) => {
  const doc = await firestore.collection(ASSISTANTS).doc(assistantId).get()
  if (!doc.exists || doc.data()?.tenantId !== tenantId) return null
  return doc
}

// ---------------------------------------------------------------------------
// „Meine Praxen" (patientTenants) — welche Praxen hat eine/ein Patient:in
// schon genutzt. Wird bei jedem Fall aktualisiert (siehe submit-case.ts).
// ---------------------------------------------------------------------------

/** Deterministische Dokument-ID — erlaubt Upsert ohne vorherige Query. */
export const patientTenantDocId = (patientId: string, tenantId: string) =>
  `${patientId}_${tenantId}`

/**
 * Merkt sich, dass eine/ein Patient:in bei dieser Praxis einen Fall hat.
 * Upsert: legt den Verknüpfungs-Eintrag beim ersten Fall an, aktualisiert
 * sonst nur `lastCaseAt`. Wird serverseitig direkt nach dem Anlegen eines
 * Falls aufgerufen — Fehler hier dürfen den Fall selbst nicht verhindern.
 */
export const recordPatientTenant = async (
  patientId: string,
  tenant: Pick<Tenant, "id" | "slug" | "name">,
) => {
  const now = Timestamp.fromDate(new Date())
  const ref = firestore
    .collection(PATIENT_TENANTS)
    .doc(patientTenantDocId(patientId, tenant.id))

  await firestore.runTransaction(async (tx) => {
    const existing = await tx.get(ref)
    tx.set(ref, {
      patientId,
      tenantId: tenant.id,
      tenantSlug: tenant.slug,
      tenantName: tenant.name,
      firstCaseAt: existing.exists ? existing.data()?.firstCaseAt : now,
      lastCaseAt: now,
    } satisfies Omit<PatientTenant, "id">)
  })
}

/** Alle Praxen, bei denen eine/ein Patient:in schon einen Fall hatte. */
export const patientTenantsFor = async (
  patientId: string,
): Promise<PatientTenant[]> => {
  const snap = await firestore
    .collection(PATIENT_TENANTS)
    .where("patientId", "==", patientId)
    .orderBy("lastCaseAt", "desc")
    .get()
  return snap.docs.map(
    (doc) =>
      ({ ...(doc.data() as Omit<PatientTenant, "id">), id: doc.id }) as PatientTenant,
  )
}
