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
import StepContainer from "../step-container"

const Step4: React.FC<{
  form: UseFormReturn<AnamnesisValues>
}> = ({ form }) => {
  return (
    <StepContainer
      title="Behandlungsgrund"
      description="Warum interessieren Sie sich für eine Behandlung?"
    >
      <FormField
        control={form.control}
        name="step4.treatmentReason"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="sr-only">
              Warum interessieren Sie sich für eine Behandlung?
            </FormLabel>
            <FormControl>
              <Textarea
                placeholder="Warum interessieren Sie sich für eine Behandlung?"
                rows={8}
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

export default Step4
