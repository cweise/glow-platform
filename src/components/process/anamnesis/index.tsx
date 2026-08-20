"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cx } from "class-variance-authority"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import { anamnesisFormSchema, AnamnesisValues } from "@/lib/schemas/anamnesis"
import { checkPhysicianAvailability } from "@/actions/check-availability"
import { Physician } from "@/lib/types/firestore"
import { Stepper } from "./stepper"
import Step1 from "./step-1"
import Step2 from "./step-2"
import Step3 from "./step-3"
import Step4 from "./step-4"
import Step5 from "./step-5"
import Step6 from "./step-6"

const Anamnesis: React.FC<{
  active: boolean
  physicians: Physician<"client">[]
  offeredTreatments?: Record<string, boolean>
  onSubmit: (values: AnamnesisValues) => void
}> = ({ active, physicians, offeredTreatments, onSubmit }) => {
  const [currentStep, setCurrentStep] = useState(1)
  const [isProcessing, setIsProcessing] = useState(false)
  const totalSteps = 6

  const form = useForm<AnamnesisValues>({
    resolver: zodResolver(anamnesisFormSchema),
    defaultValues: {
      step1: {
        cosmeticProductsWithConsultation: false,
        cosmeticSkinStructureImprovement: false,
        skinStructureImprovementAndTherapy: false,
        ablativeLaser: false,
        laserForSkinImprovement: false,
        injectableBio: false,
        injectableBotox: false,
        injectableHyaluron: false,
        skinRefreshment: false,
        eyelidTightening: false,
        lipolysisContouring: false,
        lipolysisDoubleChin: false,
      },
      step3: {
        rheuma: false,
        autoimmuneDiseases: false,
        pregnancyOrBreastfeeding: false,
        thyroidDiseases: false,
        coagulationDisorders: false,
        diabetes: false,
        bloodThinning: false,
        allergies: false,
      },
      step5: {
        images: [],
      },
      step6: {
        insuranceType: "statutory",
        physician: "",
      },
    },
  })

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className={cx("space-y-8", !active && "hidden")}
      >
        {currentStep > 1 && (
          <Button
            className="-ml-4"
            variant="ghost"
            type="button"
            onClick={() => {
              if (currentStep > 1) {
                setCurrentStep(currentStep - 1)
              }
            }}
          >
            <div
              aria-hidden
              className="rounded-full size-6 flex items-center justify-center border border-neutral-500"
            >
              <ChevronLeft className="flex size-6 text-neutral-500" />
            </div>
            Zurück
          </Button>
        )}
        <Stepper current={currentStep} total={totalSteps} />
        {currentStep === 1 && (
          <Step1 form={form} offeredTreatments={offeredTreatments} />
        )}
        {currentStep === 2 && <Step2 form={form} />}
        {currentStep === 3 && <Step3 form={form} />}
        {currentStep === 4 && <Step4 form={form} />}
        {currentStep === 5 && (
          <Step5 form={form} onProcessingChange={setIsProcessing} />
        )}
        <Step6
          form={form}
          physicians={physicians}
          className={cx(currentStep !== 6 && "hidden")}
        />

        <Button
          type={"button"}
          disabled={isProcessing}
          onClick={async () => {
            if (currentStep < totalSteps) {
              type Step = `step${1 | 2 | 3 | 4 | 5 | 6}`
              const step = `step${currentStep}` as Step

              const valid = await form.trigger(step)
              if (!valid) return

              if (currentStep === 1) {
                const step1Values = form.getValues().step1
                const selectedTreatments = Object.entries(step1Values)
                  .filter(([, selected]) => selected)
                  .map(([key]) => key)

                const result =
                  await checkPhysicianAvailability(selectedTreatments)
                if (!result.ok) {
                  toast.error(result.error)
                  return
                }
              }

              setCurrentStep((state) => state + 1)
            } else {
              form.handleSubmit(onSubmit)()
            }
          }}
          size="lg"
        >
          <div
            aria-hidden
            className="bg-white rounded-full size-6 flex items-center justify-center"
          >
            <ChevronRight className="flex size-6 text-neutral-500" />
          </div>
          <div className="pl-7 pr-8">Weiter</div>
        </Button>
      </form>
    </Form>
  )
}

export default Anamnesis
