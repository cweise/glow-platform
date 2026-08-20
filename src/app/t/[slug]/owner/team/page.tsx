import TeamManager, { TeamMember } from "@/components/owner/team-manager"
import { auth } from "@/lib/firebase-admin"
import {
  assistantsForTenant,
  physiciansForTenant,
  requireTenantOwner,
} from "@/lib/tenant"
import { Assistant, Physician } from "@/lib/types/firestore"

export const metadata = {
  title: "Team - Glow Advice",
}

const Page = async ({ params }: { params: Promise<{ slug: string }> }) => {
  const { slug } = await params
  const { tenant } = await requireTenantOwner(slug)

  const [physicianDocs, assistantDocs] = await Promise.all([
    physiciansForTenant(tenant.id).get(),
    assistantsForTenant(tenant.id).get(),
  ])

  const base: Omit<TeamMember, "email" | "pending">[] = [
    ...physicianDocs.docs.map((doc) => {
      const data = doc.data() as Physician
      return {
        id: doc.id,
        role: "physician" as const,
        title: data.title,
        firstName: data.firstName,
        lastName: data.lastName,
        job: data.job,
        isOwner: doc.id === tenant.owner,
      }
    }),
    ...assistantDocs.docs.map((doc) => {
      const data = doc.data() as Assistant
      return {
        id: doc.id,
        role: "assistant" as const,
        title: data.title,
        firstName: data.firstName,
        lastName: data.lastName,
        job: data.job,
        isOwner: doc.id === tenant.owner,
      }
    }),
  ]

  // E-Mail und Einladungsstatus kommen aus Firebase Auth. "Einladung offen"
  // heißt: die Person hat sich noch nie angemeldet.
  const users = base.length
    ? await auth.getUsers(base.map((member) => ({ uid: member.id })))
    : { users: [] }

  const byId = new Map(users.users.map((user) => [user.uid, user]))

  const members: TeamMember[] = base.map((member) => {
    const user = byId.get(member.id)
    return {
      ...member,
      email: user?.email,
      pending: !user?.metadata.lastSignInTime,
    }
  })

  return (
    <main className="flex flex-col gap-6">
      <TeamManager members={members} />
    </main>
  )
}

export default Page
