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

const Step1: React.FC<{
  form: UseFormReturn<AnamnesisValues>
}> = ({ form }) => {
  return (
    <StepContainer
      title="Interessengebiet"
      description="Bitte wählen Sie aus den folgenden Optionen aus, wofür Sie sich interessieren (Mehrfachauswahl)"
    >
      <FormField
        control={form.control}
        name="step1.cosmeticProductsWithConsultation"
        render={({ field }) => (
          <FormItem className="flex items-center gap-4">
            <FormControl>
              <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </FormControl>
            <FormLabel>
              {ANAMNESIS.step1.cosmeticProductsWithConsultation}
            </FormLabel>
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="step1.cosmeticSkinStructureImprovement"
        render={({ field }) => (
          <FormItem className="flex items-center gap-4">
            <FormControl>
              <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </FormControl>
            <FormLabel>
              {ANAMNESIS.step1.cosmeticSkinStructureImprovement}
            </FormLabel>
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="step1.skinStructureImprovementAndTherapy"
        render={({ field }) => (
          <FormItem className="flex items-center gap-4">
            <FormControl>
              <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </FormControl>
            <FormLabel>
              {ANAMNESIS.step1.skinStructureImprovementAndTherapy}
            </FormLabel>
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="step1.ablativeLaser"
        render={({ field }) => (
          <FormItem className="flex items-center gap-4">
            <FormControl>
              <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </FormControl>
            <FormLabel>{ANAMNESIS.step1.ablativeLaser}</FormLabel>
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="step1.laserForSkinImprovement"
        render={({ field }) => (
          <FormItem className="flex items-center gap-4">
            <FormControl>
              <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </FormControl>
            <FormLabel>{ANAMNESIS.step1.laserForSkinImprovement}</FormLabel>
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="step1.injectableBio"
        render={({ field }) => (
          <FormItem className="flex items-center gap-4">
            <FormControl>
              <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </FormControl>
            <FormLabel>{ANAMNESIS.step1.injectableBio}</FormLabel>
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="step1.injectableBotox"
        render={({ field }) => (
          <FormItem className="flex items-center gap-4">
            <FormControl>
              <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </FormControl>
            <FormLabel>{ANAMNESIS.step1.injectableBotox}</FormLabel>
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="step1.injectableHyaluron"
        render={({ field }) => (
          <FormItem className="flex items-center gap-4">
            <FormControl>
              <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </FormControl>
            <FormLabel>{ANAMNESIS.step1.injectableHyaluron}</FormLabel>
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="step1.skinRefreshment"
        render={({ field }) => (
          <FormItem className="flex items-center gap-4">
            <FormControl>
              <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </FormControl>
            <FormLabel>{ANAMNESIS.step1.skinRefreshment}</FormLabel>
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="step1.eyelidTightening"
        render={({ field }) => (
          <FormItem className="flex items-center gap-4">
            <FormControl>
              <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </FormControl>
            <FormLabel>{ANAMNESIS.step1.eyelidTightening}</FormLabel>
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="step1.lipolysisDoubleChin"
        render={({ field }) => (
          <FormItem className="flex items-center gap-4">
            <FormControl>
              <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </FormControl>
            <FormLabel>{ANAMNESIS.step1.lipolysisDoubleChin}</FormLabel>
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="step1.lipolysisContouring"
        render={({ field }) => (
          <FormItem className="flex items-center gap-4">
            <FormControl>
              <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </FormControl>
            <FormLabel>{ANAMNESIS.step1.lipolysisContouring}</FormLabel>
          </FormItem>
        )}
      />
      <FormMessage>{form.formState.errors.step1?.message}</FormMessage>
    </StepContainer>
  )
}

export default Step1
