"use client"

import { useState } from "react"
import Anamnesis from "@/components/process/anamnesis"
import Payment from "@/components/process/payment"
import Submission from "@/components/process/submission"
import { AnamnesisValues } from "@/lib/schemas/anamnesis"
import { Session } from "@/lib/session"
import { Physician } from "@/lib/types/firestore"
import type { StripeAddressElementChangeEvent } from "@stripe/stripe-js"

const Process: React.FC<{
  session: Session
  /** Verfügbare Ärzt:innen dieser Praxis (serverseitig tenant-gefiltert). */
  physicians: Physician<"client">[]
  /** Mandant, dem der entstehende Fall zugeordnet wird. */
  tenantId: string
  /** Von der Praxis angebotene Behandlungen (Anamnese-Schritt 1). */
  offeredTreatments?: Record<string, boolean>
}> = ({ session, physicians, tenantId, offeredTreatments }) => {
  const [currentScreen, setCurrentScreen] = useState<
    "anamnesis" | "payment" | "submission"
  >("anamnesis")
  const [anamnesis, setAnamnesis] = useState<AnamnesisValues>()
  const [payment, setPayment] = useState<{
    email: string
    address: StripeAddressElementChangeEvent["value"]
    paymentIntentId: string
  }>()

  return (
    <div className="container py-4">
      <Anamnesis
        active={currentScreen === "anamnesis"}
        physicians={physicians}
        offeredTreatments={offeredTreatments}
        onSubmit={(values) => {
          setAnamnesis(values)
          setCurrentScreen("payment")
        }}
      />
      <Payment
        anamnesis={anamnesis}
        active={currentScreen === "payment"}
        onBack={() => setCurrentScreen("anamnesis")}
        onSubmit={(values) => {
          setPayment(values)
          setCurrentScreen("submission")
        }}
      />
      {anamnesis && payment && currentScreen === "submission" && (
        <Submission
          anamnesis={anamnesis}
          payment={payment}
          session={session}
          tenantId={tenantId}
        />
      )}
    </div>
  )
}

export default Process
