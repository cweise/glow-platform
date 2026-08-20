import dotenv from "dotenv"

// Emulator-Env laden (Fallback .env). Vor firebase-admin-Import → dynamischer Import unten.
dotenv.config({ path: ".env.local" })
dotenv.config()

/**
 * Legt einen Test-Arzt im Auth-Emulator + Firestore an und weist ihn einem
 * Mandanten zu.
 *
 * Ausführen (bei laufenden Emulatoren, nach seed-tenant):
 *   pnpm dlx tsx src/scripts/seed-physician.ts
 *
 * Optional per Env:
 *   PHYSICIAN_EMAIL, PHYSICIAN_PASSWORD, TENANT_ID
 */
const main = async () => {
  const { auth, firestore } = await import("../lib/firebase-admin")
  const { ANAMNESIS } = await import("../lib/constants")

  const email = process.env.PHYSICIAN_EMAIL ?? "arzt@demo-praxis.de"
  const password = process.env.PHYSICIAN_PASSWORD ?? "test1234"
  const tenantId = process.env.TENANT_ID ?? "demo-praxis"

  // Auth-Nutzer anlegen oder vorhandenen wiederverwenden.
  let user
  try {
    user = await auth.getUserByEmail(email)
  } catch {
    user = await auth.createUser({ email, password, emailVerified: true })
  }

  // Claims: Rolle + Mandant.
  await auth.setCustomUserClaims(user.uid, { role: "physician", tenantId })

  // Unterstützt alle Behandlungen (step1), damit jeder Fall zugewiesen werden kann.
  const supportedTreatments = Object.fromEntries(
    Object.keys(ANAMNESIS.step1).map((key) => [key, true]),
  )

  await firestore.collection("physicians").doc(user.uid).set({
    id: user.uid,
    tenantId,
    title: "Dr. med.",
    firstName: "Test",
    lastName: "Ärztin",
    job: "Dermatologie",
    available: true,
    supportedTreatments,
  })

  console.log("Test-Arzt angelegt:")
  console.log(`  E-Mail:   ${email}`)
  console.log(`  Passwort: ${password}`)
  console.log(`  uid:      ${user.uid}`)
  console.log(`  tenantId: ${tenantId}`)
  console.log(`  Login:    /physician/login (zentral, routet per Claim)`)
  process.exit(0)
}

main().catch(async (err) => {
  const { reportScriptError } = await import("./script-utils")
  reportScriptError(err)
})
