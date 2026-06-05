"use server"

import { firestore } from "@/lib/firebase-admin"

export const checkPhysicianAvailability = async (
  selectedTreatments: string[],
) => {
  if (selectedTreatments.length === 0) return { ok: true }

  try {
    const physiciansSnapshot = await firestore
      .collection("physicians")
      .where("available", "==", true)
      .get()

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
