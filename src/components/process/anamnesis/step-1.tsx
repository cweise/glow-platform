import { UseFormReturn } from "react-hook-form"
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Checkbox } from "@/components/ui/checkbox"
import { ANAMNESIS } from "@/lib/constants"
import { AnamnesisValues } from "@/lib/schemas/anamnesis"
import StepContainer from "../step-container"

type TreatmentKey = keyof AnamnesisValues["step1"]

const Step1: React.FC<{
  form: UseFormReturn<AnamnesisValues>
  /**
   * Von der Praxis angebotene Behandlungen. Fehlt die Angabe, werden alle
   * angeboten (Bestandsverhalten).
   */
  offeredTreatments?: Record<string, boolean>
}> = ({ form, offeredTreatments }) => {
  const entries = (
    Object.entries(ANAMNESIS.step1) as [TreatmentKey, string][]
  ).filter(([key]) => !offeredTreatments || offeredTreatments[key])

  return (
    <StepContainer
      title="Interessengebiet"
      description="Bitte wählen Sie aus den folgenden Optionen aus, wofür Sie sich interessieren (Mehrfachauswahl)"
    >
      {entries.map(([key, label]) => (
        <FormField
          key={key}
          control={form.control}
          name={`step1.${key}`}
          render={({ field }) => (
            <FormItem className="flex items-center gap-4">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
              <FormLabel>{label}</FormLabel>
            </FormItem>
          )}
        />
      ))}
      <FormMessage>{form.formState.errors.step1?.message}</FormMessage>
    </StepContainer>
  )
}

export default Step1
