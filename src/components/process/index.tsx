"use client"

import { useState } from "react"
import Anamnesis from "@/components/process/anamnesis"
import Payment from "@/components/process/payment"
import Submission from "@/components/process/submission"
import { AnamnesisValues } from "@/lib/schemas/anamnesis"
import { Session } from "@/lib/session"
import type { StripeAddressElementChangeEvent } from "@stripe/stripe-js"

const Process: React.FC<{
  session: Session
}> = ({ session }) => {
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
        <Submission anamnesis={anamnesis} payment={payment} session={session} />
      )}
    </div>
  )
}

export default Process
