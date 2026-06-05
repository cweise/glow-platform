import { z } from "zod"

export const answerCaseFormSchema = z.object({
  title: z
    .string({ message: "E-Mail-Adresse ist erforderlich" })
    .min(1, "Der Titel ist erforderlich"),
  recommendedAction: z
    .string({ message: "Die Handlungsempfehlung ist erforderlich" })
    .min(1, "Die Handlungsempfehlung ist erforderlich"),
  treatmentsRequired: z.string().optional(),
  estimatedCosts: z.string().optional(),
})

export type AnswerCaseFormValues = z.infer<typeof answerCaseFormSchema>
