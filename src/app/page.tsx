/**
 * Plattform-Startseite (Root).
 *
 * Platzhalter für Phase 3 (echte Landingpage + Praxis-Registrierung unter
 * /register). Die eigentlichen Patienten-/Personal-Workflows liegen unter
 * /t/{slug}.
 */
export default function PlatformHome() {
  return (
    <main className="container flex flex-col items-start gap-6">
      <h1 className="mt-10 text-4xl font-bold">Glow Platform</h1>
      <p className="text-muted-foreground max-w-prose">
        Plattform für dermatologisch-ästhetische Online-Beratung. Praxen sind
        unter <code>/t/&lt;praxis&gt;</code> erreichbar. Registrierung und
        Plattform-Verwaltung folgen in einem späteren Schritt.
      </p>
    </main>
  )
}
