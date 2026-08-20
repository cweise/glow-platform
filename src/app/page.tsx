import Link from "next/link"
import { Button } from "@/components/ui/button"
import { PLATFORM_ROUTES } from "@/lib/constants"

/**
 * Plattform-Startseite (Root).
 *
 * Die eigentlichen Patienten-/Personal-Workflows liegen unter /t/{slug};
 * hier gibt es nur die Einstiege in Registrierung und Anmeldung.
 */
export default function PlatformHome() {
  return (
    <main className="container flex flex-col items-start gap-6 py-10">
      <h1 className="text-4xl font-bold">Glow Platform</h1>
      <p className="max-w-prose text-neutral-600">
        Plattform für dermatologisch-ästhetische Online-Beratung. Praxen
        registrieren sich hier und sind nach der Freischaltung unter{" "}
        <code>/t/&lt;praxis&gt;</code> für ihre Patient:innen erreichbar.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link href={PLATFORM_ROUTES.REGISTER}>Praxis registrieren</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href={PLATFORM_ROUTES.PHYSICIAN_LOGIN}>Anmeldung Praxis</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href={PLATFORM_ROUTES.PATIENT_LOGIN}>
            Anmeldung Patient:innen
          </Link>
        </Button>
      </div>
    </main>
  )
}
