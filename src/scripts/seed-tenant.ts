import dotenv from "dotenv"

// Für lokale Emulator-Entwicklung .env.local laden (Fallback .env).
// Muss VOR dem Import von firebase-admin passieren → daher dynamischer Import unten.
dotenv.config({ path: ".env.local" })
dotenv.config()

/**
 * Legt einen Demo-Mandanten im Firestore an (Emulator).
 *
 * Ausführen (bei laufenden Emulatoren):
 *   pnpm dlx tsx src/scripts/seed-tenant.ts
 *
 * Optional per Env anpassbar:
 *   TENANT_ID (Doc-ID), TENANT_SLUG, TENANT_NAME, OWNER_UID
 */
const main = async () => {
  const { firestore } = await import("../lib/firebase-admin")
  const { FieldValue } = await import("firebase-admin/firestore")

  const id = process.env.TENANT_ID ?? "demo-praxis"
  const slug = process.env.TENANT_SLUG ?? "demo"
  const name = process.env.TENANT_NAME ?? "Demo Praxis"
  const owner = process.env.OWNER_UID ?? "demo-owner-uid"

  await firestore
    .collection("tenants")
    .doc(id)
    .set({
      slug,
      name,
      status: "active",
      branding: {
        displayName: name,
        logoUrl: null,
        primaryColor: null,
        accentColor: null,
      },
      contact: {
        email: "kontakt@demo-praxis.de",
        phone: null,
      },
      owner,
      stripe: {
        connectAccountId: null,
        subscriptionId: null,
        plan: null,
        commissionBps: 1000,
      },
      createdAt: FieldValue.serverTimestamp(),
    })

  console.log(
    `Demo-Mandant angelegt: id=${id}, slug=${slug} → erreichbar unter /t/${slug}`,
  )
  process.exit(0)
}

main().catch(async (err) => {
  const { reportScriptError } = await import("./script-utils")
  reportScriptError(err)
})
