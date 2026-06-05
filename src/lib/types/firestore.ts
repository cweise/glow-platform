import { Timestamp } from "firebase-admin/firestore"
import { AnamnesisValuesSubmission } from "@/lib/schemas/anamnesis"
import { AnswerCaseFormValues } from "../schemas/answer-case"

type WithClientId<T extends "firebase" | "client"> = T extends "client"
  ? { id: string }
  : object

export type Physician<T extends "firebase" | "client" = "firebase"> = {
  id: string
  title: string
  firstName: string
  lastName: string
  job: string
  available: boolean
  supportedTreatments?: AnamnesisValuesSubmission["step1"]
} & WithClientId<T>

export type Assistant<T extends "firebase" | "client" = "firebase"> = {
  id: string
  title: string
  firstName: string
  lastName: string
  job: string
} & WithClientId<T>

export type Case<T extends "firebase" | "client" = "firebase"> = {
  id: string
  patient: {
    id: string
    email: string
    name: string
    address: {
      line1: string
      line2: string | null
      city: string
      state: string
      postal_code: string
      country: string
    }
  }
  assignedPhysician: string
  answer?: AnswerCaseFormValues & {
    user: string

    createdAt: T extends "firebase" ? Timestamp : Date
  }
  anamnesis: AnamnesisValuesSubmission
  paymentIntentId: string
  createdAt: T extends "firebase" ? Timestamp : Date
  status: "pending" | "completed"
} & WithClientId<T>
