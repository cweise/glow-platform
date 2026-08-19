import PhysicianCasePage, {
  loadPhysicianCase,
} from "@/components/physician/case-page"

type Params = Promise<{ slug: string; id: string }>

export async function generateMetadata({ params }: { params: Params }) {
  const { slug, id } = await params
  const { caseClient } = await loadPhysicianCase(slug, id)

  return {
    title: `Fall ${caseClient.patient.name} - Glow Advice`,
    description: "Details zu Fall " + caseClient.patient.name,
  }
}

const Page = async ({ params }: { params: Params }) => {
  const { slug, id } = await params
  return <PhysicianCasePage slug={slug} id={id} />
}

export default Page
