import "dotenv/config"

import { auth } from "../lib/firebase-admin"

/**
 * Setzt Custom Claims (role + optional tenantId) für einen Nutzer.
 *
 * Beispiele:
 *   EMAIL=arzt@praxis.de ROLE=physician TENANT_ID=<tid> pnpm dlx tsx src/scripts/set-user-role.ts
 *   EMAIL=admin@glow.de ROLE=platform_admin pnpm dlx tsx src/scripts/set-user-role.ts
 *
 * Rollen: physician | assistant | tenant_owner | platform_admin
 * - Für physician/assistant/tenant_owner ist TENANT_ID erforderlich.
 * - platform_admin wird ohne tenantId gesetzt.
 */
const VALID_ROLES = ["physician", "assistant", "tenant_owner", "platform_admin"]

const setUserRole = async () => {
  const email = process.env.EMAIL
  if (!email) {
    console.error("Bitte EMAIL angeben")
    process.exit(1)
  }
  const role = process.env.ROLE
  if (!role) {
    console.error("Bitte ROLE angeben")
    process.exit(1)
  }
  if (!VALID_ROLES.includes(role)) {
    console.error(
      `Ungültige ROLE "${role}". Erlaubt: ${VALID_ROLES.join(", ")}`,
    )
    process.exit(1)
  }

  const tenantId = process.env.TENANT_ID
  const needsTenant = role !== "platform_admin"
  if (needsTenant && !tenantId) {
    console.error(`Rolle "${role}" erfordert TENANT_ID`)
    process.exit(1)
  }

  const claims: { role: string; tenantId?: string } = { role }
  if (needsTenant && tenantId) claims.tenantId = tenantId

  const user = await auth.getUserByEmail(email)
  await auth.setCustomUserClaims(user.uid, claims)
  console.log(
    `Claims gesetzt für ${email}: role=${role}${
      claims.tenantId ? `, tenantId=${claims.tenantId}` : ""
    }`,
  )
}

setUserRole()
