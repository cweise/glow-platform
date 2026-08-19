import { redirect } from "next/navigation"
import { PLATFORM_ROUTES } from "@/lib/constants"

/**
 * Der Personal-Login ist zentral (/physician/login) und routet nach der
 * Anmeldung per tenantId-Claim ins richtige Praxis-Portal. Diese alte
 * praxis-spezifische Login-URL leitet daher dorthin um.
 */
const Page = async () => {
  redirect(PLATFORM_ROUTES.PHYSICIAN_LOGIN)
}

export default Page
