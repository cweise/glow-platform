import { type DecodedIdToken } from "firebase-admin/auth"
import { cookies } from "next/headers"
import { auth } from "./firebase-admin"
import { AUTH_ROLES } from "./constants"

export type Session = DecodedIdToken & {
  role?: keyof typeof AUTH_ROLES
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
