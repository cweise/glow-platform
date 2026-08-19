// Hinweis: Dieses Modul ist serverseitig (importiert firebase-admin & next/headers)
// und darf nicht in Client-Komponenten importiert werden.
import { headers } from "next/headers"
import { firestore } from "@/lib/firebase-admin"
import { TENANT_HEADERS } from "@/lib/constants"
import { Tenant } from "@/lib/types/firestore"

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

const tenantFromDoc = (
  doc: FirebaseFirestore.DocumentSnapshot,
): Tenant | null => {
  if (!doc.exists) return null
  return { ...(doc.data() as Omit<Tenant, "id">), id: doc.id } as Tenant
}

/** Lädt einen Mandanten anhand seines URL-Slugs (/t/{slug}). */
export const getTenantBySlug = async (
  slug: string,
): Promise<Tenant | null> => {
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

/** Alle buchbaren Mandanten (active/trial) — z. B. für die Praxisauswahl. */
export const getActiveTenants = async (): Promise<Tenant[]> => {
  const snap = await firestore
    .collection(TENANTS)
    .where("status", "in", ["active", "trial"])
    .get()
  return snap.docs.map(
    (doc) => ({ ...(doc.data() as Omit<Tenant, "id">), id: doc.id }) as Tenant,
  )
}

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
// Zentrale, mandantengebundene Query-Builder (Admin SDK).
// Diese kapseln den tenantId-Filter. Pages/Actions greifen ausschließlich
// hierüber auf mandantengebundene Daten zu.
// ---------------------------------------------------------------------------

/** Alle Fälle eines Mandanten (über die cases-Subcollections hinweg). */
export const casesForTenant = (tenantId: string) =>
  firestore.collectionGroup("cases").where("tenantId", "==", tenantId)

/** Alle Ärzt:innen eines Mandanten. */
export const physiciansForTenant = (tenantId: string) =>
  firestore.collection("physicians").where("tenantId", "==", tenantId)

/** Verfügbare Ärzt:innen eines Mandanten. */
export const availablePhysiciansForTenant = (tenantId: string) =>
  physiciansForTenant(tenantId).where("available", "==", true)

/** Alle Assistent:innen eines Mandanten. */
export const assistantsForTenant = (tenantId: string) =>
  firestore.collection("assistants").where("tenantId", "==", tenantId)
