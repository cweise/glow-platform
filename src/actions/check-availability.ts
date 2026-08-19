"use server"

import { availablePhysiciansForTenant, getTenantContext } from "@/lib/tenant"

/**
 * Prüft, ob die aktuelle Praxis (aus dem Tenant-Kontext des Requests) die
 * gewählten Behandlungen überhaupt anbietet. Läuft ausschließlich auf den
 * Ärzt:innen dieser Praxis.
 */
export const checkPhysicianAvailability = async (
  selectedTreatments: string[],
) => {
  if (selectedTreatments.length === 0) return { ok: true }

  try {
    const tenant = await getTenantContext()
    if (!tenant) return { ok: false, error: "Praxis nicht gefunden." }

    const physiciansSnapshot = await availablePhysiciansForTenant(
      tenant.id,
    ).get()

    const availablePhysicians = physiciansSnapshot.docs.filter((doc) => {
      const data = doc.data()
      const supportedTreatments = data.supportedTreatments as
        | Record<string, boolean>
        | undefined

      // If field is missing, assume they support all (default behavior)
      if (!supportedTreatments) return true

      // Check if physician supports ALL selected treatments
      return selectedTreatments.every(
        (treatment) => supportedTreatments[treatment],
      )
    })

    if (availablePhysicians.length > 0) {
      return { ok: true }
    } else {
      return {
        ok: false,
        error:
          "Für die ausgewählten Behandlungen steht derzeit leider kein(e) Ärztin/Arzt zur Verfügung. Bitte passen Sie Ihre Auswahl an.",
      }
    }
  } catch (error) {
    console.error("Error checking availability:", error)
    return { ok: false, error: "Fehler bei der Überprüfung der Verfügbarkeit." }
  }
}

/**
 * Prüft kurz vor der Zahlung, ob die ausgewählte Ärztin/der ausgewählte Arzt
 * noch verfügbar ist. Ersetzt den früheren clientseitigen Firestore-Zugriff,
 * damit Patient:innen die physicians-Collection nicht direkt lesen müssen.
 */
export const checkSelectedPhysician = async (physicianId: string) => {
  try {
    const tenant = await getTenantContext()
    if (!tenant) return { ok: false, available: false }

    const snap = await availablePhysiciansForTenant(tenant.id)
      .where("id", "==", physicianId)
      .limit(1)
      .get()

    return { ok: true, available: !snap.empty }
  } catch (error) {
    console.error("Error checking selected physician:", error)
    return { ok: false, available: false }
  }
}
