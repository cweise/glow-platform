"use server"

import { revalidatePath } from "next/cache"
import { AUTH_ROLES, PLATFORM_ROUTES } from "@/lib/constants"
import { verifySession } from "@/lib/session"
import { setTenantStatus } from "@/lib/tenant"
import { TenantStatus } from "@/lib/types/firestore"
import { ActionResult } from "@/lib/types/action"

/** Status, die aus der Plattform-Verwaltung heraus gesetzt werden dürfen. */
const ALLOWED: TenantStatus[] = [
  "trial",
  "active",
  "suspended",
  "rejected",
  "pending",
]

/**
 * Setzt den Status einer Praxis. Ausschließlich für platform_admin.
 * Die Prüfung passiert hier erneut (nicht nur im Layout), weil Server Actions
 * direkt aufrufbar sind.
 */
export const updateTenantStatus = async (
  tenantId: string,
  status: TenantStatus,
): Promise<ActionResult> => {
  const session = await verifySession()
  if (!session || session.role !== AUTH_ROLES.platformAdmin) {
    return { ok: false, error: "Unauthorized" }
  }

  if (!ALLOWED.includes(status)) {
    return { ok: false, error: "Unbekannter Status" }
  }

  try {
    await setTenantStatus(tenantId, status)
    revalidatePath(PLATFORM_ROUTES.ADMIN)
    return { ok: true }
  } catch (err) {
    console.error(err)
    return { ok: false, error: "Status konnte nicht geändert werden" }
  }
}
