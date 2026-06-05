"use server"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { AUTH_ROLES, ROUTES } from "@/lib/constants"
import { verifySession } from "@/lib/session"

export const logout = async () => {
  const session = await verifySession()
  if (!session) {
    return redirect(ROUTES.PATIENT_LOGIN)
  }

  const cookieStore = await cookies()
  cookieStore.delete("session")

  if (
    session.role === AUTH_ROLES.physician ||
    session.role === AUTH_ROLES.assistant
  ) {
    return redirect(ROUTES.PHYSICIAN_LOGIN)
  } else {
    return redirect(ROUTES.PATIENT_LOGIN)
  }
}
