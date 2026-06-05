"use server"

import { StripeAddressElementChangeEvent } from "@stripe/stripe-js"
import { Timestamp } from "firebase-admin/firestore"
import {
  AnamnesisValuesSubmission,
  anamnesisSubmissionSchema,
} from "@/lib/schemas/anamnesis"
import { stripe } from "@/lib/stripe"
import { firestore, auth } from "@/lib/firebase-admin"
import { Case } from "@/lib/types/firestore"
import { verifySession } from "@/lib/session"
import { from, resend } from "@/lib/resend"
import CaseSubmitted from "@/emails/case-submitted"

const resendApiKey = process.env.RESEND_API_KEY
if (!resendApiKey) throw new Error("Missing RESEND_API_KEY")

export const submitCase = async (data: {
  anamnesis: AnamnesisValuesSubmission
  payment: {
    email: string
    address: StripeAddressElementChangeEvent["value"]
    paymentIntentId: string
  }
}) => {
  const session = await verifySession()
  if (!session) return { ok: false, error: "Unauthorized" }

  const parsed = anamnesisSubmissionSchema.safeParse(data.anamnesis)
  if (!parsed.success) {
    return { ok: false, error: parsed.error.message }
  }

  try {
    const paymentIntent = await stripe.paymentIntents.retrieve(
      data.payment.paymentIntentId,
    )

    if (paymentIntent.status !== "succeeded") {
      return { ok: false, error: "Payment not successful" }
    }

    const caseId = paymentIntent.id.slice(3)

    const [physicianDocs] = await Promise.all([
      firestore.collection("physicians").where("available", "==", true).get(),
    ])
    const physicians = physicianDocs.docs.map((doc) => doc.data())

    const selectedTreatments = Object.entries(data.anamnesis.step1)
      .filter(([, selected]) => selected)
      .map(([key]) => key)

    const suitablePhysicians = physicians.filter((physician) => {
      const supportedTreatments = physician.supportedTreatments
      if (!supportedTreatments) return true
      return selectedTreatments.every((t) => supportedTreatments[t])
    })

    let assignedPhysician: string
    if (data.anamnesis.step6.physician) {
      const foundPhysician = suitablePhysicians.find(
        (physician) => physician.id === data.anamnesis.step6.physician,
      )
      if (!foundPhysician) {
        return {
          ok: false,
          error: `Selected physician ${data.anamnesis.step6.physician} not available or does not support selected treatments`,
        }
      }
      assignedPhysician = foundPhysician.id
    } else {
      if (suitablePhysicians.length === 0) {
        return {
          ok: false,
          error: "No suitable physician found for the selected treatments",
        }
      }

      // Find the physician with the least amount of pending cases
      const physicianCaseCounts = await Promise.all(
        suitablePhysicians.map(async (physician) => {
          const casesSnapshot = await firestore
            .collectionGroup("cases")
            .where("assignedPhysician", "==", physician.id)
            .where("status", "==", "pending")
            .get()
          return { physician, caseCount: casesSnapshot.size }
        }),
      )
      const leastBusyPhysician = physicianCaseCounts.reduce((prev, curr) =>
        prev.caseCount < curr.caseCount ? prev : curr,
      )
      assignedPhysician = leastBusyPhysician.physician.id
    }

    const caseObject: Case = {
      id: caseId,
      patient: {
        id: session.uid,
        email: data.payment.email,
        name: data.payment.address.name,
        address: data.payment.address.address,
      },
      assignedPhysician,
      anamnesis: data.anamnesis,
      paymentIntentId: paymentIntent.id,
      createdAt: Timestamp.fromDate(new Date()),
      status: "pending",
    }

    await firestore
      .collection("patients")
      .doc(session.uid)
      .collection("cases")
      .doc(caseId)
      .set(caseObject)

    const physicianUser = await auth.getUser(assignedPhysician)
    if (!physicianUser.email)
      return {
        ok: false,
        error: `Email for physician ${assignedPhysician} not found`,
      }

    // Get all available physicians to include in CC
    const otherAvailablePhysicians = suitablePhysicians.filter(
      (p) => p.id !== assignedPhysician,
    )
    const otherPhysicianUsers = await auth.getUsers(
      otherAvailablePhysicians.map((p) => ({ uid: p.id })),
    )
    const otherPhysicianEmails = otherPhysicianUsers.users
      .map((user) => user.email)
      .filter((email) => email !== undefined)

    const assistantSnapshots = await firestore.collection("assistants").get()
    const assistantIds = assistantSnapshots.docs.map((doc) => doc.id)

    const assistantUsers = await auth.getUsers(
      assistantIds.map((id) => ({ uid: id })),
    )
    const assistantEmails = assistantUsers.users
      .map((user) => user.email)
      .filter((email) => email !== undefined)

    const additionalEmails = process.env.CASE_ADDITIONAL_EMAILS
      ? process.env.CASE_ADDITIONAL_EMAILS.split(",").map((e) => e.trim())
      : []

    const { error } = await resend.emails.send({
      from,
      to: [physicianUser.email],
      cc: [...otherPhysicianEmails, ...assistantEmails, ...additionalEmails],
      subject: `Neuer Fall`,
      react: CaseSubmitted({}),
    })

    if (error) {
      console.error(error)
      return { ok: false, error: "Failed to send email notification" }
    }

    return { ok: true }
  } catch (error) {
    console.error(error)
    return { ok: false, error: "An error occurred while submitting the case." }
  }
}
