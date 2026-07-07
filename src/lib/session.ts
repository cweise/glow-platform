import { type DecodedIdToken } from "firebase-admin/auth"
import { cookies } from "next/headers"
import { auth } from "./firebase-admin"
import { AUTH_ROLES } from "./constants"

export type Session = DecodedIdToken & {
  /** Rolle aus den Custom Claims. Patienten haben keine Rolle. */
  role?: (typeof AUTH_ROLES)[keyof typeof AUTH_ROLES]
  /**
   * Mandant aus den Custom Claims. Für Personal (physician/assistant/
   * tenant_owner) gesetzt. Patienten sind praxisübergreifend → kein tenantId.
   * platform_admin ebenfalls ohne tenantId.
   */
  tenantId?: string
}

export const verifySession = async () => {
  const cookieStore = await cookies()
  const sessionCookie = cookieStore.get("session")
  if (!sessionCookie) {
    return false
  }

  try {
    const decodedIdToken = await auth.verifySessionCookie(
      sessionCookie.value,
      true,
    )
    return decodedIdToken as Session
  } catch (err) {
    console.error(err)
    return false
  }
}
