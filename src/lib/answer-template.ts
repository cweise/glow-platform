/**
 * Vorbelegung des Antwortfelds („Empfohlenes Vorgehen“) für Ärzt:innen.
 * Kontaktweg und Praxisname kommen aus dem Branding der Praxis (Phase 4) —
 * früher waren Telefonnummer und Name der Pilotpraxis fest eingetragen.
 */
export const answerTemplate = ({
  physicianName,
  practiceName,
  phone,
  email,
}: {
  physicianName: string
  practiceName: string
  phone: string | null
  email: string | null
}) => {
  const contact = phone
    ? `Für eine Terminvereinbarung melden Sie sich gerne telefonisch unter der Nummer: ${phone}`
    : email
      ? `Für eine Terminvereinbarung melden Sie sich gerne per E-Mail unter: ${email}`
      : "Für eine Terminvereinbarung melden Sie sich gerne bei uns."

  return `\n\n${contact} \n\nMit freundlichen Grüßen \n${physicianName} \n\n${practiceName}`
}
