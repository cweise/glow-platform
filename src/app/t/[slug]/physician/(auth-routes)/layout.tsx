import { AUTH_ROLES } from "@/lib/constants"
import { getAssistantClient, getPhysicianClient } from "@/lib/firebase-data"
import {
  findAssistantForTenant,
  findPhysicianForTenant,
  requireStaffTenant,
} from "@/lib/tenant"
import Header from "@/components/header"

const Layout = async ({
  children,
  case: caseComponent,
  params,
}: Readonly<{
  children: React.ReactNode
  case: React.ReactNode
  params: Promise<{ slug: string }>
}>) => {
  const { slug } = await params
  const { session, tenant } = await requireStaffTenant(slug)

  let user
  if (session.role === AUTH_ROLES.physician) {
    const physicianDoc = await findPhysicianForTenant(tenant.id, session.uid)
    if (physicianDoc) user = getPhysicianClient(physicianDoc)
  } else if (session.role === AUTH_ROLES.assistant) {
    const assistantDoc = await findAssistantForTenant(tenant.id, session.uid)
    if (assistantDoc) user = getAssistantClient(assistantDoc)
  }

  return (
    <>
      <Header session={session} user={user} slug={slug} />
      <main className="flex flex-col gap-9 md:gap-10 xl:gap-11">
        {children}
        {caseComponent}
      </main>
    </>
  )
}

export default Layout
