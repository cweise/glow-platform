import { UseFormReturn } from "react-hook-form"
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form"
import { Checkbox } from "@/components/ui/checkbox"
import { ANAMNESIS } from "@/lib/constants"
import { AnamnesisValues } from "@/lib/schemas/anamnesis"
import StepContainer from "../step-container"

const Step3: React.FC<{
  form: UseFormReturn<AnamnesisValues>
}> = ({ form }) => {
  return (
    <StepContainer
      title="Vorerkrankungen"
      description="Leiden Sie unter folgenden Erkrankungen oder sind schwanger? Bitte markieren Sie die zutreffenden."
    >
      <FormField
        control={form.control}
        name="step3.rheuma"
        render={({ field }) => (
          <FormItem className="flex items-center gap-4">
            <FormControl>
              <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </FormControl>
            <FormLabel>{ANAMNESIS.step3.rheuma}</FormLabel>
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="step3.autoimmuneDiseases"
        render={({ field }) => (
          <FormItem className="flex items-center gap-4">
            <FormControl>
              <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </FormControl>
            <FormLabel>{ANAMNESIS.step3.autoimmuneDiseases}</FormLabel>
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="step3.pregnancyOrBreastfeeding"
        render={({ field }) => (
          <FormItem className="flex items-center gap-4">
            <FormControl>
              <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </FormControl>
            <FormLabel>{ANAMNESIS.step3.pregnancyOrBreastfeeding}</FormLabel>
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="step3.thyroidDiseases"
        render={({ field }) => (
          <FormItem className="flex items-center gap-4">
            <FormControl>
              <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </FormControl>
            <FormLabel>{ANAMNESIS.step3.thyroidDiseases}</FormLabel>
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="step3.coagulationDisorders"
        render={({ field }) => (
          <FormItem className="flex items-center gap-4">
            <FormControl>
              <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </FormControl>
            <FormLabel>{ANAMNESIS.step3.coagulationDisorders}</FormLabel>
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="step3.diabetes"
        render={({ field }) => (
          <FormItem className="flex items-center gap-4">
            <FormControl>
              <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </FormControl>
            <FormLabel>{ANAMNESIS.step3.diabetes}</FormLabel>
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="step3.bloodThinning"
        render={({ field }) => (
          <FormItem className="flex items-center gap-4">
            <FormControl>
              <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </FormControl>
            <FormLabel>{ANAMNESIS.step3.bloodThinning}</FormLabel>
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="step3.allergies"
        render={({ field }) => (
          <FormItem className="flex items-center gap-4">
            <FormControl>
              <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </FormControl>
            <FormLabel>{ANAMNESIS.step3.allergies}</FormLabel>
          </FormItem>
        )}
      />
    </StepContainer>
  )
}

export default Step3
