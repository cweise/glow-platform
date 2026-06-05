import { redirect } from "next/navigation"
import Link from "next/link"
import Header from "@/components/header"
import { AUTH_ROLES, ROUTES } from "@/lib/constants"
import { verifySession } from "@/lib/session"
import { Button } from "@/components/ui/button"

const NotFound = async () => {
  const session = await verifySession()
  if (!session) {
    redirect(ROUTES.PHYSICIAN_LOGIN)
  } else if (
    session.role !== AUTH_ROLES.physician &&
    session.role !== AUTH_ROLES.assistant
  ) {
    redirect(ROUTES.PATIENT_DASHBOARD)
  }

  return (
    <>
      <Header session={session} />
      <main className="container flex flex-col gap-6 items-start">
        <h1 className="text-6xl font-bold mt-10">Seite nicht gefunden</h1>
        <Button asChild>
          <Link href={ROUTES.PHYSICIAN_DASHBOARD}>Zurück zum Dashboard</Link>
        </Button>
      </main>
    </>
  )
}

export default NotFound
