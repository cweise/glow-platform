"use server"

import { Timestamp } from "firebase-admin/firestore"
import { verifySession } from "@/lib/session"
import { firestore } from "@/lib/firebase-admin"
import { findCaseForTenant, getTenantById, isStaffRole } from "@/lib/tenant"
import { absoluteUrl, toTenantBranding } from "@/lib/branding"
import { tenantRoutes } from "@/lib/constants"
import {
  answerCaseFormSchema,
  AnswerCaseFormValues,
} from "@/lib/schemas/answer-case"
import { Case } from "@/lib/types/firestore"
import { fromFor, replyToFor, resend } from "@/lib/resend"
import PatientCaseCompleted from "@/emails/patient-case-completed"

export const answerCase = async (id: string, data: AnswerCaseFormValues) => {
  const session = await verifySession()
  if (!session || !isStaffRole(session.role) || !session.tenantId) {
    return { ok: false, error: "Unauthorized" }
  }

  try {
    answerCaseFormSchema.parse(data)
  } catch (error) {
    console.error(error)
    return { ok: false, error: "Invalid data" }
  }

  // Nur Fälle der eigenen Praxis sind auffindbar — fremde Fälle verhalten
  // sich wie nicht existierende.
  const caseDoc = await findCaseForTenant(session.tenantId, id)
  if (!caseDoc?.exists) {
    return { ok: false, error: "Case not found" }
  }
  const caseData = caseDoc.data() as Case
  if (caseData.status !== "pending") {
    return { ok: false, error: "Case is not pending" }
  }

  await firestore
    .collection("patients")
    .doc(caseData.patient.id)
    .collection("cases")
    .doc(id)
    .update({
      answer: {
        ...data,
        user: session.uid,
        createdAt: Timestamp.fromDate(new Date()),
      },
      status: "completed",
    } as Case)

  const tenant = await getTenantById(session.tenantId)
  if (!tenant) return { ok: false, error: "Tenant not found" }
  const branding = toTenantBranding(tenant)

  const { error } = await resend.emails.send({
    from: fromFor(branding),
    replyTo: replyToFor(branding),
    to: [caseData.patient.email],
    subject: `Antwort von ${branding.name}`,
    react: PatientCaseCompleted({
      branding,
      dashboardUrl: absoluteUrl(tenantRoutes(tenant.slug).patientDashboard),
    }),
  })

  if (error) {
    console.error("Error sending email:", error)
    return { ok: false, error: "Failed to send email" }
  }

  return { ok: true }
}
