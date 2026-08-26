import { Timestamp } from "firebase-admin/firestore"
import { AnamnesisValuesSubmission } from "@/lib/schemas/anamnesis"
import { AnswerCaseFormValues } from "../schemas/answer-case"

/**
 * Lebenszyklus einer Praxis auf der Plattform.
 * - pending:   registriert, wartet auf Freischaltung durch die Plattform
 * - trial:     freigeschaltet, Testphase — buchbar
 * - active:    zahlender Kunde — buchbar
 * - suspended: vorübergehend gesperrt (z. B. Zahlungsausfall)
 * - rejected:  Antrag abgelehnt
 */
export type TenantStatus =
  | "pending"
  | "trial"
  | "active"
  | "suspended"
  | "rejected"

/** Status, in denen eine Praxis für Patient:innen erreichbar ist. */
export const BOOKABLE_TENANT_STATUS: TenantStatus[] = ["trial", "active"]

type WithClientId<T extends "firebase" | "client"> = T extends "client"
  ? { id: string }
  : object

/**
 * Ein Mandant (Praxis) der Plattform.
 *
 * Datenmodell-Konvention (SaaS-Umbau):
 * - `physicians`, `assistants` und die `cases`-Subcollections tragen ein
 *   `tenantId`-Feld, das auf `Tenant.id` verweist.
 * - Zugriff wird über `tenantId` gefiltert (siehe `src/lib/tenant.ts`) und in
 *   den Firestore-Rules zusätzlich erzwungen.
 */
export type Tenant<T extends "firebase" | "client" = "firebase"> = {
  id: string
  /** URL-Segment für `/t/{slug}` — plattformweit eindeutig, kleingeschrieben. */
  slug: string
  name: string
  status: TenantStatus
  branding: {
    displayName: string
    logoUrl: string | null
    primaryColor: string | null
    accentColor: string | null
  }
  contact: {
    email: string
    phone: string | null
  }
  /** Welche Behandlungen die Praxis anbietet (Anamnese step1). */
  supportedTreatments?: AnamnesisValuesSubmission["step1"]
  /** uid des tenant_owner. */
  owner: string
  stripe?: {
    /** Express-Connect-Konto der Praxis (Phase 5). */
    connectAccountId: string | null
    subscriptionId: string | null
    plan: string | null
    /** Provision der Plattform in Basispunkten (z. B. 1000 = 10 %). */
    commissionBps: number | null
  }
  createdAt: T extends "firebase" ? Timestamp : Date
  /** Wann der Status zuletzt geändert wurde (Freischaltung, Sperrung, …). */
  statusUpdatedAt?: T extends "firebase" ? Timestamp : Date
} & WithClientId<T>

export type Physician<T extends "firebase" | "client" = "firebase"> = {
  id: string
  /** Mandant, zu dem diese Person gehört. Pflicht (Phase 2). */
  tenantId: string
  title: string
  firstName: string
  lastName: string
  job: string
  available: boolean
  supportedTreatments?: AnamnesisValuesSubmission["step1"]
} & WithClientId<T>

export type Assistant<T extends "firebase" | "client" = "firebase"> = {
  id: string
  /** Mandant, zu dem diese Person gehört. Pflicht (Phase 2). */
  tenantId: string
  title: string
  firstName: string
  lastName: string
  job: string
} & WithClientId<T>

/**
 * Verknüpfung Patient:in ↔ Praxis — welche Praxen hat eine/ein Patient:in
 * schon genutzt. Dient der „Meine Praxen"-Übersicht für Multi-Praxis-
 * Patient:innen (Patienten-Accounts sind praxisübergreifend, siehe `Case`).
 *
 * Dokument-ID: `{patientId}_{tenantId}` (siehe `patientTenantDocId` in
 * `src/lib/tenant.ts`) — macht das Dokument pro Patient:in/Praxis eindeutig
 * und erlaubt ein Upsert ohne vorherige Query.
 */
export type PatientTenant<T extends "firebase" | "client" = "firebase"> = {
  id: string
  patientId: string
  tenantId: string
  /** Für Anzeige/Verlinkung ohne Zusatz-Read auf `tenants/{tenantId}`. */
  tenantSlug: string
  tenantName: string
  firstCaseAt: T extends "firebase" ? Timestamp : Date
  lastCaseAt: T extends "firebase" ? Timestamp : Date
} & WithClientId<T>

export type Case<T extends "firebase" | "client" = "firebase"> = {
  id: string
  /**
   * Mandant, dem dieser Fall gehört. Bestimmt, welche Praxis den Fall sieht
   * und bearbeitet. Pflicht (Phase 2) und in jeder Query gefiltert.
   */
  tenantId: string
  patient: {
    id: string
    email: string
    name: string
    address: {
      line1: string
      line2: string | null
      city: string
      state: string
      postal_code: string
      country: string
    }
  }
  assignedPhysician: string
  answer?: AnswerCaseFormValues & {
    user: string

    createdAt: T extends "firebase" ? Timestamp : Date
  }
  anamnesis: AnamnesisValuesSubmission
  paymentIntentId: string
  createdAt: T extends "firebase" ? Timestamp : Date
  status: "pending" | "completed"
} & WithClientId<T>
