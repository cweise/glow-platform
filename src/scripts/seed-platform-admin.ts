import dotenv from "dotenv"

// Emulator-Env laden (Fallback .env). Vor firebase-admin-Import → dynamischer Import unten.
dotenv.config({ path: ".env.local" })
dotenv.config()

/**
 * Legt eine:n Plattform-Admin im Auth-Emulator an (bzw. hebt eine:n
 * bestehende:n Nutzer:in auf diese Rolle).
 *
 * Ausführen (bei laufenden Emulatoren):
 *   pnpm dlx tsx src/scripts/seed-platform-admin.ts
 *
 * Optional per Env:
 *   ADMIN_EMAIL, ADMIN_PASSWORD
 */
const main = async () => {
  const { auth } = await import("../lib/firebase-admin")

  const email = process.env.ADMIN_EMAIL ?? "admin@glow-platform.de"
  const password = process.env.ADMIN_PASSWORD ?? "test1234"

  let user
  try {
    user = await auth.getUserByEmail(email)
  } catch {
    user = await auth.createUser({ email, password, emailVerified: true })
  }

  // platform_admin ist bewusst an keine Praxis gebunden → kein tenantId-Claim.
  await auth.setCustomUserClaims(user.uid, { role: "platform_admin" })

  console.log("Plattform-Admin angelegt:")
  console.log(`  E-Mail:   ${email}`)
  console.log(`  Passwort: ${password}`)
  console.log(`  uid:      ${user.uid}`)
  console.log(`  Login:    /physician/login → leitet nach /admin`)
  process.exit(0)
}

main().catch(async (err) => {
  const { reportScriptError } = await import("./script-utils")
  reportScriptError(err)
})
