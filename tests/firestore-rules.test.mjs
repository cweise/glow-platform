/**
 * Rules-Tests für die Mandantentrennung (Firestore).
 *
 * Ausführen (benötigt Java + Firebase-Emulatoren):
 *   pnpm test:rules
 *
 * Der Test startet den Firestore-Emulator, lädt firestore.rules und prüft, dass
 * Personal ausschließlich Daten der eigenen Praxis sieht.
 */
import {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails,
} from "@firebase/rules-unit-testing"
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore"

const env = await initializeTestEnvironment({
  projectId: "demo-glow-platform",
  firestore: { host: "127.0.0.1", port: 8080 },
})

await env.clearFirestore()

// --- Testdaten (ohne Rules) ---
await env.withSecurityRulesDisabled(async (ctx) => {
  const db = ctx.firestore()
  await setDoc(doc(db, "tenants/t1"), { slug: "praxis-a", name: "Praxis A" })
  await setDoc(doc(db, "tenants/t2"), { slug: "praxis-b", name: "Praxis B" })
  await setDoc(doc(db, "physicians/doc-a"), {
    id: "doc-a",
    tenantId: "t1",
    available: true,
  })
  await setDoc(doc(db, "physicians/doc-b"), {
    id: "doc-b",
    tenantId: "t2",
    available: true,
  })
  await setDoc(doc(db, "assistants/as-a"), { id: "as-a", tenantId: "t1" })
  await setDoc(doc(db, "patients/pat-1/cases/c1"), { id: "c1", tenantId: "t1" })
  await setDoc(doc(db, "patients/pat-1/cases/c2"), { id: "c2", tenantId: "t2" })
})

const physA = env
  .authenticatedContext("doc-a", { role: "physician", tenantId: "t1" })
  .firestore()
const physB = env
  .authenticatedContext("doc-b", { role: "physician", tenantId: "t2" })
  .firestore()
const assistA = env
  .authenticatedContext("as-a", { role: "assistant", tenantId: "t1" })
  .firestore()
const patient = env.authenticatedContext("pat-1").firestore()
const otherPatient = env.authenticatedContext("pat-2").firestore()
const platformAdmin = env
  .authenticatedContext("adm", { role: "platform_admin" })
  .firestore()
const owner = env
  .authenticatedContext("own-a", { role: "tenant_owner", tenantId: "t1" })
  .firestore()

const tests = [
  // Personal-Stammdaten
  [
    "Arzt liest eigenes Profil (t1)",
    () => assertSucceeds(getDoc(doc(physA, "physicians/doc-a"))),
  ],
  [
    "Arzt liest Profil aus fremder Praxis -> deny",
    () => assertFails(getDoc(doc(physA, "physicians/doc-b"))),
  ],
  [
    "Assistenz liest Kolleg:in (t1)",
    () => assertSucceeds(getDoc(doc(assistA, "physicians/doc-a"))),
  ],
  [
    "Assistenz liest fremde Praxis -> deny",
    () => assertFails(getDoc(doc(assistA, "physicians/doc-b"))),
  ],
  [
    "Patient:in liest physicians -> deny",
    () => assertFails(getDoc(doc(patient, "physicians/doc-a"))),
  ],
  [
    "Plattform-Admin liest physicians",
    () => assertSucceeds(getDoc(doc(platformAdmin, "physicians/doc-b"))),
  ],

  // Schreibzugriffe auf Profile
  [
    "Arzt aktualisiert eigenes Profil",
    () =>
      assertSucceeds(
        updateDoc(doc(physA, "physicians/doc-a"), { available: false }),
      ),
  ],
  [
    "Arzt aendert tenantId -> deny",
    () =>
      assertFails(
        updateDoc(doc(physA, "physicians/doc-a"), { tenantId: "t2" }),
      ),
  ],
  [
    "Arzt aendert id -> deny",
    () => assertFails(updateDoc(doc(physA, "physicians/doc-a"), { id: "x" })),
  ],
  [
    "Assistenz aktualisiert Kolleg:in (t1)",
    () =>
      assertSucceeds(
        updateDoc(doc(assistA, "physicians/doc-a"), { available: true }),
      ),
  ],
  [
    "Personal t2 aktualisiert Profil in t1 -> deny",
    () =>
      assertFails(
        updateDoc(doc(physB, "physicians/doc-a"), { available: false }),
      ),
  ],

  // Assistenz-Stammdaten
  [
    "Personal t1 liest Assistenz t1",
    () => assertSucceeds(getDoc(doc(physA, "assistants/as-a"))),
  ],
  [
    "Personal t2 liest Assistenz t1 -> deny",
    () => assertFails(getDoc(doc(physB, "assistants/as-a"))),
  ],

  // Fälle
  [
    "Patient:in liest eigenen Fall",
    () => assertSucceeds(getDoc(doc(patient, "patients/pat-1/cases/c1"))),
  ],
  [
    "Fremde:r Patient:in liest Fall -> deny",
    () => assertFails(getDoc(doc(otherPatient, "patients/pat-1/cases/c1"))),
  ],
  [
    "Personal t1 liest Fall aus t1",
    () => assertSucceeds(getDoc(doc(physA, "patients/pat-1/cases/c1"))),
  ],
  [
    "Personal t1 liest Fall aus t2 -> deny",
    () => assertFails(getDoc(doc(physA, "patients/pat-1/cases/c2"))),
  ],
  [
    "Fall per Client schreiben -> deny",
    () =>
      assertFails(
        updateDoc(doc(physA, "patients/pat-1/cases/c1"), {
          status: "completed",
        }),
      ),
  ],

  // Mandanten-Dokumente
  [
    "Eigene Praxis lesbar",
    () => assertSucceeds(getDoc(doc(physA, "tenants/t1"))),
  ],
  [
    "Fremde Praxis -> deny",
    () => assertFails(getDoc(doc(physA, "tenants/t2"))),
  ],
  [
    "Patient:in liest tenants -> deny",
    () => assertFails(getDoc(doc(patient, "tenants/t1"))),
  ],
  [
    "Praxis-Doc per Client schreiben -> deny",
    () => assertFails(updateDoc(doc(physA, "tenants/t1"), { name: "hack" })),
  ],
  [
    "Inhaber:in liest eigene Praxis",
    () => assertSucceeds(getDoc(doc(owner, "tenants/t1"))),
  ],
  [
    "Inhaber:in liest fremde Praxis -> deny",
    () => assertFails(getDoc(doc(owner, "tenants/t2"))),
  ],
  [
    "Inhaber:in schaltet eigene Praxis frei -> deny",
    () =>
      assertFails(updateDoc(doc(owner, "tenants/t1"), { status: "active" })),
  ],
  [
    "Plattform-Admin liest jede Praxis",
    () => assertSucceeds(getDoc(doc(platformAdmin, "tenants/t2"))),
  ],
]

let failed = 0
for (const [name, fn] of tests) {
  try {
    await fn()
    console.info("  PASS  " + name)
  } catch (err) {
    failed++
    console.error("  FAIL  " + name + "  -> " + (err?.message ?? err))
  }
}

await env.cleanup()

if (failed === 0) {
  console.info(`\nAlle ${tests.length} Rules-Tests bestanden.`)
} else {
  console.error(`\n${failed} von ${tests.length} Rules-Tests fehlgeschlagen.`)
  process.exit(1)
}
