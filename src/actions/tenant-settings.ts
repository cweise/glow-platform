"use server"

import { revalidatePath } from "next/cache"
import { auth, firestore } from "@/lib/firebase-admin"
import {
  AUTH_ROLES,
  ANAMNESIS,
  TENANT_PATH_PREFIX,
  tenantRoutes,
} from "@/lib/constants"
import {
  BrandingValues,
  InviteMemberValues,
  TreatmentsValues,
  brandingSchema,
  inviteMemberSchema,
  treatmentsSchema,
} from "@/lib/schemas/tenant-settings"
import {
  findAssistantForTenant,
  findPhysicianForTenant,
  getOwnerContext,
  updateTenant,
} from "@/lib/tenant"
import { fromFor, replyToFor, resend } from "@/lib/resend"
import { isTenantBrandingAssetUrl, toTenantBranding } from "@/lib/branding"
import { Tenant } from "@/lib/types/firestore"
import TeamInvitation from "@/emails/team-invitation"
import { ActionResult } from "@/lib/types/action"

const UNAUTHORIZED: ActionResult = { ok: false, error: "Unauthorized" }

/** Branding und Kontaktdaten der eigenen Praxis speichern. */
export const updateBranding = async (
  values: BrandingValues,
): Promise<ActionResult> => {
  const context = await getOwnerContext()
  if (!context) return UNAUTHORIZED

  const parsed = brandingSchema.safeParse(values)
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Ungültige Eingabe",
    }
  }
  const data = parsed.data

  // Bilder nur aus dem eigenen Branding-Ordner (siehe isTenantBrandingAssetUrl).
  for (const url of [data.logoUrl, data.heroImageUrl]) {
    if (url && !isTenantBrandingAssetUrl(url, context.tenant.id)) {
      return { ok: false, error: "Bitte das Bild über den Upload hinzufügen." }
    }
  }

  try {
    await updateTenant(context.tenant.id, {
      name: data.name,
      branding: {
        displayName: data.displayName,
        logoUrl: data.logoUrl || null,
        heroImageUrl: data.heroImageUrl || null,
        primaryColor: data.primaryColor || null,
        accentColor: data.accentColor || null,
      },
      contact: {
        email: data.contactEmail,
        phone: data.contactPhone || null,
      },
    })
    // Branding wirkt in allen Bereichen der Praxis (Tenant-Layout). Die Routen
    // sind ohnehin dynamisch (Session); das räumt nur einen etwaigen Cache ab.
    revalidatePath(`${TENANT_PATH_PREFIX}/[slug]`, "layout")
    return { ok: true }
  } catch (err) {
    console.error(err)
    return { ok: false, error: "Speichern fehlgeschlagen" }
  }
}

/**
 * Angebotene Behandlungen der Praxis speichern.
 * Unbekannte Schlüssel werden verworfen — die Liste ist an ANAMNESIS.step1
 * gebunden.
 */
export const updateTreatments = async (
  values: TreatmentsValues,
): Promise<ActionResult> => {
  const context = await getOwnerContext()
  if (!context) return UNAUTHORIZED

  const parsed = treatmentsSchema.safeParse(values)
  if (!parsed.success) return { ok: false, error: "Ungültige Eingabe" }

  const known = Object.keys(ANAMNESIS.step1)
  const treatments = Object.fromEntries(
    known.map((key) => [key, parsed.data.treatments[key] === true]),
  )

  if (!Object.values(treatments).some(Boolean)) {
    return {
      ok: false,
      error: "Bitte mindestens eine Behandlung anbieten.",
    }
  }

  try {
    await firestore
      .collection("tenants")
      .doc(context.tenant.id)
      .update({ supportedTreatments: treatments })
    revalidatePath(tenantRoutes(context.tenant.slug).ownerTreatments)
    return { ok: true }
  } catch (err) {
    console.error(err)
    return { ok: false, error: "Speichern fehlgeschlagen" }
  }
}

/** Einladungsmail mit Passwort-Link verschicken. */
const sendInvitation = async (email: string, tenant: Tenant) => {
  const actionUrl = await auth.generatePasswordResetLink(email)
  const branding = toTenantBranding(tenant)
  const { error } = await resend.emails.send({
    from: fromFor(branding),
    replyTo: replyToFor(branding),
    to: [email],
    subject: `Einladung zu ${branding.name}`,
    react: TeamInvitation({ branding, actionUrl }),
  })
  if (error) throw error
}

/**
 * Neues Teammitglied anlegen: Firebase-User + Claims + Stammdaten-Dokument in
 * der eigenen Praxis. Das Passwort vergibt die Person selbst über den Link aus
 * der Einladungsmail.
 */
export const inviteTeamMember = async (
  values: InviteMemberValues,
): Promise<ActionResult> => {
  const context = await getOwnerContext()
  if (!context) return UNAUTHORIZED

  const parsed = inviteMemberSchema.safeParse(values)
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Ungültige Eingabe",
    }
  }
  const data = parsed.data
  const tenantId = context.tenant.id

  let uid: string
  let createdUser = false
  try {
    const user = await auth.createUser({
      email: data.email,
      displayName: `${data.firstName} ${data.lastName}`,
    })
    uid = user.uid
    createdUser = true
  } catch (err) {
    const code = (err as { code?: string }).code
    if (code === "auth/email-already-exists") {
      return {
        ok: false,
        error:
          "Für diese E-Mail-Adresse existiert bereits ein Konto auf der Plattform.",
      }
    }
    console.error(err)
    return { ok: false, error: "Einladung fehlgeschlagen" }
  }

  try {
    await auth.setCustomUserClaims(uid, { role: data.role, tenantId })

    const collection =
      data.role === AUTH_ROLES.physician ? "physicians" : "assistants"

    await firestore
      .collection(collection)
      .doc(uid)
      .set({
        id: uid,
        tenantId,
        title: data.title || "",
        firstName: data.firstName,
        lastName: data.lastName,
        job: data.job || "",
        // Neue Ärzt:innen starten verfügbar, damit sie Fälle erhalten können.
        ...(data.role === AUTH_ROLES.physician ? { available: true } : {}),
      })
  } catch (err) {
    console.error(err)
    if (createdUser) {
      try {
        await auth.deleteUser(uid)
      } catch (cleanupErr) {
        console.error(cleanupErr)
      }
    }
    return { ok: false, error: "Einladung fehlgeschlagen" }
  }

  revalidatePath(tenantRoutes(context.tenant.slug).ownerTeam)

  // Das Konto steht auch dann, wenn der Mailversand scheitert — die Einladung
  // lässt sich dann erneut anstoßen.
  try {
    await sendInvitation(data.email, context.tenant)
  } catch (err) {
    console.error(err)
    return {
      ok: true,
      warning:
        "Konto angelegt, aber die Einladungsmail konnte nicht versendet werden. Bitte erneut senden.",
    }
  }

  return { ok: true }
}

/** Einladungsmail erneut verschicken. */
export const resendInvitation = async (
  memberId: string,
): Promise<ActionResult> => {
  const context = await getOwnerContext()
  if (!context) return UNAUTHORIZED

  const member =
    (await findPhysicianForTenant(context.tenant.id, memberId)) ??
    (await findAssistantForTenant(context.tenant.id, memberId))
  if (!member) return { ok: false, error: "Teammitglied nicht gefunden" }

  try {
    const user = await auth.getUser(memberId)
    if (!user.email) return { ok: false, error: "Kein E-Mail-Konto hinterlegt" }
    await sendInvitation(user.email, context.tenant)
    return { ok: true }
  } catch (err) {
    console.error(err)
    return { ok: false, error: "Einladung konnte nicht versendet werden" }
  }
}

/**
 * Teammitglied entfernen: Stammdaten und Konto werden gelöscht.
 * Bereits bearbeitete Fälle bleiben erhalten (sie verweisen nur auf die ID).
 */
export const removeTeamMember = async (
  memberId: string,
): Promise<ActionResult> => {
  const context = await getOwnerContext()
  if (!context) return UNAUTHORIZED

  if (memberId === context.tenant.owner) {
    return {
      ok: false,
      error: "Die Inhaberin/der Inhaber kann nicht entfernt werden.",
    }
  }

  const physician = await findPhysicianForTenant(context.tenant.id, memberId)
  const assistant = physician
    ? null
    : await findAssistantForTenant(context.tenant.id, memberId)

  if (!physician && !assistant) {
    return { ok: false, error: "Teammitglied nicht gefunden" }
  }

  try {
    await (physician ?? assistant)!.ref.delete()
    await auth.deleteUser(memberId)
    revalidatePath(tenantRoutes(context.tenant.slug).ownerTeam)
    return { ok: true }
  } catch (err) {
    console.error(err)
    return { ok: false, error: "Entfernen fehlgeschlagen" }
  }
}
