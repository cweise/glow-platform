import { z } from "zod"

const hexColor = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, "Bitte eine Hex-Farbe angeben, z. B. #1F2937")

export const brandingSchema = z.object({
  name: z
    .string({ message: "Praxisname ist erforderlich" })
    .min(2, "Mindestens 2 Zeichen")
    .max(100, "Höchstens 100 Zeichen"),
  displayName: z
    .string({ message: "Anzeigename ist erforderlich" })
    .min(2, "Mindestens 2 Zeichen")
    .max(100, "Höchstens 100 Zeichen"),
  primaryColor: hexColor.optional().or(z.literal("")),
  accentColor: hexColor.optional().or(z.literal("")),
  logoUrl: z.string().url("Ungültige URL").optional().or(z.literal("")),
  heroImageUrl: z.string().url("Ungültige URL").optional().or(z.literal("")),
  contactEmail: z
    .string({ message: "Kontakt-E-Mail ist erforderlich" })
    .email("Ungültige E-Mail-Adresse"),
  contactPhone: z
    .string()
    .max(40, "Höchstens 40 Zeichen")
    .optional()
    .or(z.literal("")),
})

export type BrandingValues = z.infer<typeof brandingSchema>

/** Angebotene Behandlungen: dieselben Schlüssel wie ANAMNESIS.step1. */
export const treatmentsSchema = z.object({
  treatments: z.record(z.string(), z.boolean()),
})

export type TreatmentsValues = z.infer<typeof treatmentsSchema>

export const TEAM_ROLES = ["physician", "assistant"] as const

export const inviteMemberSchema = z.object({
  email: z
    .string({ message: "E-Mail-Adresse ist erforderlich" })
    .email("Ungültige E-Mail-Adresse"),
  role: z.enum(TEAM_ROLES, { message: "Bitte eine Rolle wählen" }),
  title: z
    .string()
    .max(50, "Höchstens 50 Zeichen")
    .optional()
    .or(z.literal("")),
  firstName: z
    .string({ message: "Vorname ist erforderlich" })
    .min(2, "Mindestens 2 Zeichen"),
  lastName: z
    .string({ message: "Nachname ist erforderlich" })
    .min(2, "Mindestens 2 Zeichen"),
  job: z.string().max(80, "Höchstens 80 Zeichen").optional().or(z.literal("")),
})

export type InviteMemberValues = z.infer<typeof inviteMemberSchema>
