"use server"

import { revalidatePath } from "next/cache"
import { auth, firestore } from "@/lib/firebase-admin"
import { AUTH_ROLES, ANAMNESIS, tenantRoutes } from "@/lib/constants"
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
import { from, resend } from "@/lib/resend"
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

  try {
    await updateTenant(context.tenant.id, {
      name: data.name,
      branding: {
        displayName: data.displayName,
        logoUrl: data.logoUrl || null,
        primaryColor: data.primaryColor || null,
        accentColor: data.accentColor || null,
      },
      contact: {
        email: data.contactEmail,
        phone: data.contactPhone || null,
      },
    })
    revalidatePath(tenantRoutes(context.tenant.slug).owner)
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
const sendInvitation = async (email: string, practiceName: string) => {
  const actionUrl = await auth.generatePasswordResetLink(email)
  const { error } = await resend.emails.send({
    from,
    to: [email],
    subject: `Einladung zu ${practiceName}`,
    react: TeamInvitation({ practiceName, actionUrl }),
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
    await sendInvitation(data.email, context.tenant.name)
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
    await sendInvitation(user.email, context.tenant.name)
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
