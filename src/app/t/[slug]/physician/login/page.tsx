import { redirect } from "next/navigation"

/**
 * Der Personal-Login ist zentral (/physician/login) und routet nach der
 * Anmeldung per tenantId-Claim ins richtige Praxis-Portal. Diese alte
 * praxis-spezifische Login-URL leitet daher dorthin um.
 */
const Page = async () => {
  redirect("/physician/login")
}

export default Page
