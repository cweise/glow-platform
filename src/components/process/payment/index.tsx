"use client"

import { Elements } from "@stripe/react-stripe-js"
import { loadStripe } from "@stripe/stripe-js"
import React, { useEffect, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cx } from "class-variance-authority"
import {
  AddressElement,
  LinkAuthenticationElement,
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js"
import { StripeAddressElementChangeEvent } from "@stripe/stripe-js"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { doc, getDoc } from "firebase/firestore"
import { Button } from "@/components/ui/button"
import { paymentIntent } from "@/actions/payment-intent"
import { firestore } from "@/lib/firebase"
import { AnamnesisValues } from "@/lib/schemas/anamnesis"
import { getPhysicianClient } from "@/lib/firebase-data"
import StepContainer from "../step-container"

const publicKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY

if (!publicKey) {
  throw new Error("Missing Stripe public key")
}

const stripe = loadStripe(publicKey)

const PaymentForm: React.FC<{
  onSubmit: (values: {
    email: string
    address: StripeAddressElementChangeEvent["value"]
    paymentIntentId: string
  }) => void
  anamnesis: AnamnesisValues | undefined
}> = ({ onSubmit, anamnesis }) => {
  const stripe = useStripe()
  const elements = useElements()

  const [email, setEmail] = useState<string>()
  const [address, setAddress] =
    useState<StripeAddressElementChangeEvent["value"]>()
  const [loading, setLoading] = useState(false)

  return (
    <StepContainer
      title="Zahlung"
      description="Bezahlen Sie bequem via Kreditkarte."
    >
      <form
        className="space-y-5"
        onSubmit={async (e) => {
          e.preventDefault()

          if (!stripe) throw new Error("stripe has not loaded yet.")
          if (!elements) throw new Error("Stripe Elements has not loaded yet.")
          setLoading(true)

          if (!anamnesis) {
            toast.error("Ein Fehler ist aufgetreten", {
              description: "Bitte versuchen Sie es später erneut.",
            })
            setLoading(false)
            return
          }

          // Check if the selected physician is still available and show a warning if not
          if (anamnesis.step6.physician) {
            const physicianDocRef = doc(
              firestore,
              "physicians",
              anamnesis.step6.physician,
            )
            const physicianDoc = await getDoc(physicianDocRef)
            const physician = getPhysicianClient(physicianDoc)
            if (!physician.available) {
              toast.warning("Ärztin/Arzt nicht mehr verfügbar", {
                description:
                  "Bitte gehen Sie einen Schritt zurück und wählen eine(n) andere(n) Ärztin/Arzt aus.",
              })
              setLoading(false)
              return
            }
          }

          const { paymentIntent, error } = await stripe.confirmPayment({
            elements,
            redirect: "if_required",
          })

          if (error) {
            setLoading(false)
          } else {
            if (!email || !address) {
              toast.error("Ein Fehler ist aufgetreten", {
                description: "Bitte füllen Sie alle Felder aus.",
              })
              setLoading(false)
              return
            }
            onSubmit({ email, address, paymentIntentId: paymentIntent.id })
          }
        }}
      >
        <LinkAuthenticationElement
          onChange={(event) => {
            setEmail(event.value.email)
          }}
        />
        <AddressElement
          onChange={(event) => {
            setAddress(event.value)
          }}
          options={{
            mode: "billing",
            defaultValues: {
              address: {
                country: "DE",
              },
            },
          }}
        />
        <PaymentElement />
        <div className="max-w-2xl flex flex-col gap-2">
          <p>
            Die fachärztliche Diagnose und persönliche Handlungsempfehlung
            kostet <em className="font-bold not-italic">50,00 €</em>. <br />
            Die Summe wird Ihnen auf die Behandlung angerechnet.
          </p>
        </div>
        <Button size={"lg"} disabled={loading}>
          {loading ? (
            <Loader2 className="animate-spin" />
          ) : (
            <div
              aria-hidden
              className="bg-white rounded-full size-6 flex items-center justify-center"
            >
              <ChevronRight className="flex size-6 text-neutral-500" />
            </div>
          )}
          <div className="pl-7 pr-8">Bezahlen</div>
        </Button>
      </form>
    </StepContainer>
  )
}

const Stripe: React.FC<{
  anamnesis: AnamnesisValues | undefined
  active: boolean
  onBack: () => void
  onSubmit: (values: {
    email: string
    address: StripeAddressElementChangeEvent["value"]
    paymentIntentId: string
  }) => void
}> = ({ anamnesis, active, onBack, onSubmit }) => {
  const [clientSecret, setClientSecret] = useState("")

  useEffect(() => {
    const getClientSecret = async () => {
      const clientSecret = await paymentIntent()
      setClientSecret(clientSecret || "")
    }
    getClientSecret()
  }, [])

  // Get CSS variable value
  const getColorValue = (variable: string) => {
    if (typeof window !== "undefined") {
      return getComputedStyle(document.documentElement)
        .getPropertyValue(variable)
        .trim()
    }
    return "#56728b"
  }

  return (
    <div className={cx(!active && "hidden")}>
      <Button
        className="-ml-4 mb-8"
        variant="ghost"
        type="button"
        onClick={onBack}
      >
        <div
          aria-hidden
          className="rounded-full size-6 flex items-center justify-center border border-neutral-500"
        >
          <ChevronLeft className="flex size-6 text-neutral-500" />
        </div>
        Zurück
      </Button>
      {clientSecret && (
        <Elements
          stripe={stripe}
          options={{
            clientSecret,
            locale: "de",
            fonts: [
              {
                cssSrc:
                  "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans",
              },
            ],
            appearance: {
              variables: {
                borderRadius: "8px",
                colorPrimary: getColorValue("--color-neutral-500"),
                colorText: getColorValue("--color-neutral-500"),
                fontSizeSm: "16px",
                fontFamily: "Plus Jakarta Sans",
                spacingUnit: "5px",
                gridRowSpacing: "20px",
              },
            },
          }}
        >
          <PaymentForm onSubmit={onSubmit} anamnesis={anamnesis} />
        </Elements>
      )}
    </div>
  )
}

export default Stripe
