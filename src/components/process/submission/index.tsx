"use client"

import { uploadBytes, ref } from "firebase/storage"
import { useEffect, useRef, useState } from "react"
import { StripeAddressElementChangeEvent } from "@stripe/stripe-js"
import { useParams, useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { storage } from "@/lib/firebase"
import { Progress } from "@/components/ui/progress"
import {
  AnamnesisValues,
  AnamnesisValuesSubmission,
} from "@/lib/schemas/anamnesis"
import { submitCase } from "@/actions/submit-case"
import { Session } from "@/lib/session"
import { tenantRoutes } from "@/lib/constants"
import { useTenantBranding } from "@/components/tenant-branding-provider"

const Submission: React.FC<{
  anamnesis: AnamnesisValues
  payment: {
    email: string
    address: StripeAddressElementChangeEvent["value"]
    paymentIntentId: string
  }
  session: Session
  tenantId: string
}> = ({ anamnesis, payment, session, tenantId }) => {
  const [progress, setProgress] = useState(0)
  const effectRan = useRef(false)

  const router = useRouter()
  const { slug } = useParams<{ slug: string }>()
  const { contactEmail } = useTenantBranding()

  useEffect(() => {
    // Prevent effect from running more than once in development due to React strict mode
    if (effectRan.current) return
    effectRan.current = true

    const images = anamnesis.step5.images
    const progressIncrement = 100 / ((images?.length || 0) + 1)

    const uploadImages = async () => {
      const imagesRes = []
      for (let index = 0; index < (images?.length || 0); index++) {
        if (!images) break
        const image = images[index]
        // Mandantengescopeter Pfad — die Storage-Rules binden den Zugriff
        // an den tenantId-Claim des Personals.
        const storageRef = ref(
          storage,
          `tenants/${tenantId}/patients/${session.uid}/cases/${payment.paymentIntentId.slice(3)}/${index + 1}.${image.type.split("/")[1]}`,
        )
        try {
          const imageUploadResult = await uploadBytes(storageRef, image)
          imagesRes.push(imageUploadResult.metadata.fullPath)
        } catch (error) {
          console.error(error)
          imagesRes.push("")
        } finally {
          setProgress((state) => state + progressIncrement)
        }
      }
      const allImagesUploaded = imagesRes.every((res) => res)

      const anamnesisValuesSubmission: AnamnesisValuesSubmission = {
        ...anamnesis,
        step5: {
          images: imagesRes,
        },
      }

      const submitCaseRes = await submitCase({
        payment,
        anamnesis: anamnesisValuesSubmission,
      })
      setProgress((state) => state + progressIncrement)

      if (!submitCaseRes.ok || !allImagesUploaded) {
        toast.error("Fehler beim Übermitteln Ihrer Daten", {
          description:
            "Ihre Zahlung war erfolgreich aber ein Fehler ist aufgetreten beim Übermitteln Ihrer Anamnesedaten an uns. Bitte kontaktieren Sie uns direkt unter " +
            contactEmail +
            " mit Angabe dieser Zahlungsreferenz: " +
            payment.paymentIntentId,
          duration: 20000,
        })
      } else {
        toast.success("Ihre Daten wurden erfolgreich übermittelt")
      }
      router.push(tenantRoutes(slug).patientDashboard)
    }

    uploadImages()
  }, [anamnesis, contactEmail, payment, router, session.uid, slug, tenantId])

  return (
    <div className="mt-10 flex flex-col items-center gap-10">
      <h1 className="text-center text-4xl font-semibold">
        Ihre Zahlung war erfolgreich
      </h1>
      <div className="mx-auto flex max-w-md flex-col items-center gap-4">
        <Progress value={progress} />
        <div className="flex gap-2">
          <Loader2 className="animate-spin" />
          Ihre Daten werden übermittelt. Seite nicht schließen.
        </div>
      </div>
    </div>
  )
}

export default Submission
