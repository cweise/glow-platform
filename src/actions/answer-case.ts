"use server"

import { Timestamp } from "firebase-admin/firestore"
import { AUTH_ROLES } from "@/lib/constants"
import { verifySession } from "@/lib/session"
import { firestore } from "@/lib/firebase-admin"
import {
  answerCaseFormSchema,
  AnswerCaseFormValues,
} from "@/lib/schemas/answer-case"
import { Case } from "@/lib/types/firestore"
import { from, resend } from "@/lib/resend"
import PatientCaseCompleted from "@/emails/patient-case-completed"

export const answerCase = async (id: string, data: AnswerCaseFormValues) => {
  const session = await verifySession()
  if (
    !session ||
    (session.role !== AUTH_ROLES.physician &&
      session.role !== AUTH_ROLES.assistant)
  ) {
    return { ok: false, error: "Unauthorized" }
  }

  try {
    answerCaseFormSchema.parse(data)
  } catch (error) {
    console.error(error)
    return { ok: false, error: "Invalid data" }
  }

  const casesDocs = await firestore
    .collectionGroup("cases")
    .where("id", "==", id)
    .get()
  const caseDoc = casesDocs.docs[0]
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

  const { error } = await resend.emails.send({
    from,
    to: [caseData.patient.email],
    subject: `Antwort auf Fall erhalten`,
    react: PatientCaseCompleted({}),
  })

  if (error) {
    console.error("Error sending email:", error)
    return { ok: false, error: "Failed to send email" }
  }

  return { ok: true }
}
