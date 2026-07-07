"use server"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { AUTH_ROLES, tenantRoutes } from "@/lib/constants"
import { verifySession } from "@/lib/session"

export const logout = async (slug: string) => {
  const r = tenantRoutes(slug)
  const session = await verifySession()
  if (!session) {
    return redirect(r.patientLogin)
  }

  const cookieStore = await cookies()
  cookieStore.delete("session")

  if (
    session.role === AUTH_ROLES.physician ||
    session.role === AUTH_ROLES.assistant
  ) {
    return redirect(r.physicianLogin)
  } else {
    return redirect(r.patientLogin)
  }
}
