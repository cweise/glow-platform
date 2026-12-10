import { Resend } from "resend"
import { emailSenderName, TenantBranding } from "@/lib/branding"

const resendApiKey = process.env.RESEND_API_KEY
if (!resendApiKey) throw new Error("Missing Resend API key")
export const resend = new Resend(resendApiKey)
const adminEmailFrom = process.env.ADMIN_EMAIL_FROM

/**
 * Absender im Namen einer Praxis: „Praxis X über Glow <noreply@…>“.
 * Die Adresse bleibt die verifizierte Plattform-Domain; Antworten gehen per
 * replyTo an die Kontaktadresse der Praxis (siehe replyToFor).
 */
export const fromFor = (branding: Pick<TenantBranding, "name">) =>
  `${emailSenderName(branding)} <${adminEmailFrom}>`

/** Reply-To = Kontakt-E-Mail der Praxis, falls hinterlegt. */
export const replyToFor = (branding: Pick<TenantBranding, "contactEmail">) =>
  branding.contactEmail ? [branding.contactEmail] : undefined
