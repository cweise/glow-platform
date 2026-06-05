import {
  DocumentData,
  QueryDocumentSnapshot,
  DocumentSnapshot,
} from "firebase/firestore"
import {
  DocumentSnapshot as AdminDocumentSnapshot,
  DocumentData as AdminDocumentData,
} from "firebase-admin/firestore"
import { Assistant, Case, Physician } from "./types/firestore"

export const getCaseClient = (
  caseDoc: AdminDocumentSnapshot<AdminDocumentData, AdminDocumentData>,
) => {
  const caseData = caseDoc.data() as Case
  const doc: Case<"client"> = {
    ...caseData,
    createdAt: caseData.createdAt.toDate(),
    answer: caseData.answer
      ? {
          ...caseData.answer,
          createdAt: caseData.answer.createdAt.toDate(),
        }
      : undefined,
  }

  return doc
}

export const getPhysicianClient = (
  physicianDoc:
    | AdminDocumentSnapshot<AdminDocumentData, AdminDocumentData>
    | QueryDocumentSnapshot<DocumentData, DocumentData>
    | DocumentSnapshot<DocumentData, DocumentData>,
) => {
  const physicianData = physicianDoc.data() as Physician
  const physician: Physician<"client"> = {
    ...physicianData,
  }

  return physician
}

export const getAssistantClient = (
  assistantDoc:
    | AdminDocumentSnapshot<AdminDocumentData, AdminDocumentData>
    | QueryDocumentSnapshot<DocumentData, DocumentData>
    | DocumentSnapshot<DocumentData, DocumentData>,
) => {
  const assistantData = assistantDoc.data() as Assistant
  const assistant: Assistant<"client"> = {
    ...assistantData,
  }

  return assistant
}
