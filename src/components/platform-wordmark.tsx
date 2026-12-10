import { PLATFORM_NAME } from "@/lib/branding"

/**
 * Platzhalter-Wortmarke der Plattform für praxisunabhängige Seiten (Logins).
 * Ersetzt das Logo der Pilotpraxis, bis ein eigenes Glow-Logo existiert.
 */
const PlatformWordmark = () => (
  <span className="text-6xl font-semibold tracking-tight text-neutral-800">
    {PLATFORM_NAME}
  </span>
)

export default PlatformWordmark
