import { z } from "zod"

/**
 * Praxis-Slug = URL-Segment unter /t/{slug}.
 * Bewusst eng gefasst: kleingeschrieben, keine Umlaute, keine doppelten
 * Bindestriche — der Slug taucht in jeder URL der Praxis auf.
 */
export const tenantSlugSchema = z
  .string({ message: "Wunsch-Adresse ist erforderlich" })
  .min(3, "Mindestens 3 Zeichen")
  .max(40, "Höchstens 40 Zeichen")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Nur Kleinbuchstaben, Ziffern und einzelne Bindestriche",
  )

export const registerTenantSchema = z.object({
  practiceName: z
    .string({ message: "Praxisname ist erforderlich" })
    .min(2, "Mindestens 2 Zeichen")
    .max(100, "Höchstens 100 Zeichen"),
  slug: tenantSlugSchema,
  ownerFirstName: z
    .string({ message: "Vorname ist erforderlich" })
    .min(2, "Mindestens 2 Zeichen"),
  ownerLastName: z
    .string({ message: "Nachname ist erforderlich" })
    .min(2, "Mindestens 2 Zeichen"),
  email: z
    .string({ message: "E-Mail-Adresse ist erforderlich" })
    .email("Ungültige E-Mail-Adresse"),
  password: z
    .string({ message: "Passwort ist erforderlich" })
    .min(8, "Das Passwort muss mindestens 8 Zeichen lang sein")
    .max(128, "Höchstens 128 Zeichen"),
  phone: z
    .string()
    .max(40, "Höchstens 40 Zeichen")
    .optional()
    .or(z.literal("")),
})

export type RegisterTenantValues = z.infer<typeof registerTenantSchema>

/** Macht aus einem Praxisnamen einen brauchbaren Slug-Vorschlag. */
export const suggestSlug = (name: string) =>
  name
    .toLowerCase()
    .replaceAll("ä", "ae")
    .replaceAll("ö", "oe")
    .replaceAll("ü", "ue")
    .replaceAll("ß", "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
