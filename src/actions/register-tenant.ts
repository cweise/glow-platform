"use server"

import { Timestamp } from "firebase-admin/firestore"
import { auth, firestore } from "@/lib/firebase-admin"
import { AUTH_ROLES, RESERVED_TENANT_SLUGS } from "@/lib/constants"
import {
  RegisterTenantValues,
  registerTenantSchema,
} from "@/lib/schemas/register-tenant"
import { isTenantSlugAvailable } from "@/lib/tenant"
import { ActionResult } from "@/lib/types/action"

/**
 * Selbstregistrierung einer Praxis.
 *
 * Die Praxis wird mit Status `pending` angelegt und ist damit weder für
 * Patient:innen sichtbar noch für das eigene Personal nutzbar — erst die
 * Freischaltung durch eine:n platform_admin schaltet sie frei.
 *
 * Der Owner-Account entsteht sofort (inkl. Claims), damit sich die Praxis
 * anmelden und den Status ihres Antrags sehen kann.
 */
export const registerTenant = async (
  data: RegisterTenantValues,
): Promise<ActionResult> => {
  const parsed = registerTenantSchema.safeParse(data)
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Ungültige Eingabe",
    }
  }

  const values = parsed.data
  const slug = values.slug.toLowerCase()

  if (RESERVED_TENANT_SLUGS.includes(slug)) {
    return {
      ok: false,
      error: "Diese Adresse ist reserviert. Bitte wählen Sie eine andere.",
    }
  }

  if (!(await isTenantSlugAvailable(slug))) {
    return {
      ok: false,
      error:
        "Diese Adresse ist bereits vergeben. Bitte wählen Sie eine andere.",
    }
  }

  // Owner-Account anlegen. Existiert die E-Mail schon, bricht der Vorgang ab —
  // eine Person kann derzeit nur eine Praxis besitzen.
  let uid: string
  try {
    const user = await auth.createUser({
      email: values.email,
      password: values.password,
      displayName: `${values.ownerFirstName} ${values.ownerLastName}`,
    })
    uid = user.uid
  } catch (err) {
    console.error(err)
    const code = (err as { code?: string }).code
    if (code === "auth/email-already-exists") {
      return {
        ok: false,
        error:
          "Für diese E-Mail-Adresse existiert bereits ein Konto. Bitte melden Sie sich an.",
      }
    }
    return {
      ok: false,
      error: "Registrierung fehlgeschlagen. Bitte später erneut versuchen.",
    }
  }

  try {
    const tenantRef = firestore.collection("tenants").doc()

    await tenantRef.set({
      slug,
      name: values.practiceName,
      status: "pending",
      branding: {
        displayName: values.practiceName,
        logoUrl: null,
        primaryColor: null,
        accentColor: null,
      },
      contact: {
        email: values.email,
        phone: values.phone || null,
      },
      owner: uid,
      stripe: {
        connectAccountId: null,
        subscriptionId: null,
        plan: null,
        commissionBps: null,
      },
      createdAt: Timestamp.fromDate(new Date()),
      statusUpdatedAt: Timestamp.fromDate(new Date()),
    })

    await auth.setCustomUserClaims(uid, {
      role: AUTH_ROLES.tenantOwner,
      tenantId: tenantRef.id,
    })

    return { ok: true }
  } catch (err) {
    console.error(err)
    // Aufräumen, damit eine halb angelegte Registrierung nicht die E-Mail
    // blockiert und ein erneuter Versuch möglich bleibt.
    try {
      await auth.deleteUser(uid)
    } catch (cleanupErr) {
      console.error(cleanupErr)
    }
    return {
      ok: false,
      error: "Registrierung fehlgeschlagen. Bitte später erneut versuchen.",
    }
  }
}
