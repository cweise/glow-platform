import { UseFormReturn } from "react-hook-form"
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Textarea } from "@/components/ui/textarea"
import { AnamnesisValues } from "@/lib/schemas/anamnesis"
import { Input } from "@/components/ui/input"
import StepContainer from "../step-container"

const Step2: React.FC<{
  form: UseFormReturn<AnamnesisValues>
}> = ({ form }) => {
  return (
    <StepContainer
      title="Behandlungen und Produkte in der Vergangenheit"
      description="Welche Produkte oder Behandlungen wurden bisher angewendet?"
    >
      <FormField
        control={form.control}
        name="step2.pastTreatmentsProducts"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="sr-only">
              Welche Produkte oder Behandlungen wurden bisher angewendet?
            </FormLabel>
            <FormControl>
              <Textarea
                placeholder="Welche Produkte oder Behandlungen wurden bisher angewendet?"
                rows={8}
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="step2.pastTreatmentsDate"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              Wann fanden die bisherigen Behandlungen statt?
            </FormLabel>
            <FormControl>
              <Input
                placeholder="Wann fanden die bisherigen Behandlungen statt?"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </StepContainer>
  )
}

export default Step2
