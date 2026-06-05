import { z } from "zod"

export const anamnesisFormSchema = z.object({
  step1: z
    .object({
      cosmeticProductsWithConsultation: z.boolean(),
      cosmeticSkinStructureImprovement: z.boolean(),
      skinStructureImprovementAndTherapy: z.boolean(),
      ablativeLaser: z.boolean(),
      laserForSkinImprovement: z.boolean(),
      injectableBio: z.boolean(),
      injectableBotox: z.boolean(),
      injectableHyaluron: z.boolean(),
      skinRefreshment: z.boolean(),
      eyelidTightening: z.boolean(),
      lipolysisDoubleChin: z.boolean(),
      lipolysisContouring: z.boolean(),
    })
    .refine((data) => Object.values(data).some((value) => value), {
      message: "Bitte wählen Sie mindestens eine Option aus.",
    }),
  step2: z.object({
    pastTreatmentsProducts: z
      .string({
        message: "Bitte die bisherigen Produkte oder Behandlungen angeben.",
      })
      .min(1, "Bitte die bisherigen Produkte oder Behandlungen angeben."),
    pastTreatmentsDate: z
      .string({
        message: "Bitte das Datum der bisherigen Behandlungen angeben.",
      })
      .min(1, "Bitte das Datum der bisherigen Behandlungen angeben.")
      .optional(),
  }),
  step3: z.object({
    rheuma: z.boolean(),
    autoimmuneDiseases: z.boolean(),
    pregnancyOrBreastfeeding: z.boolean(),
    thyroidDiseases: z.boolean(),
    coagulationDisorders: z.boolean(),
    diabetes: z.boolean(),
    bloodThinning: z.boolean(),
    allergies: z.boolean(),
  }),
  step4: z.object({
    treatmentReason: z
      .string({
        message: "Bitte den Grund für die Behandlung angeben.",
      })
      .min(1, "Bitte den Grund für die Behandlung angeben."),
  }),
  step5: z.object({
    images: z
      .array(
        z
          .instanceof(File, { message: "Ungültige Datei" })
          .refine((file) => file.size > 0, { message: "Ungültiges Bild" })
          .refine((file) => ["image/jpeg", "image/png"].includes(file.type), {
            message: "Bild muss vom Typ JPEG oder PNG sein",
          })
          .refine((file) => file.size <= 1024 * 1000, {
            message: "Bild muss kleiner als 1MB sein",
          }),
      )
      .min(1, "Bitte laden Sie mindestens ein Bild hoch."),
  }),
  step6: z.object({
    insuranceType: z.enum(["statutory", "private"], {
      message: "Bitte wählen Sie Ihre Versicherungsart aus.",
    }),
    physician: z.string().optional(),
  }),
})

export type AnamnesisValues = z.infer<typeof anamnesisFormSchema>

export const anamnesisSubmissionSchema = anamnesisFormSchema
  .omit({ step5: true, step6: true })
  .extend({
    step5: z.object({
      images: z.array(z.string()),
    }),
    step6: z.object({
      insuranceType: z.enum(["statutory", "private"]).optional(),
      physician: z.string().optional(),
    }),
  })

export type AnamnesisValuesSubmission = z.infer<
  typeof anamnesisSubmissionSchema
>
