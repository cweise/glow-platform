import PatientCasePage, {
  loadPatientCase,
} from "@/components/patient/case-page"

type Params = Promise<{ slug: string; id: string }>

export async function generateMetadata({ params }: { params: Params }) {
  const { slug, id } = await params
  const { caseClient } = await loadPatientCase(slug, id)

  return {
    title: `Fall ${caseClient.patient.name} - Glow Advice`,
    description: "Details zu Fall " + caseClient.patient.name,
  }
}

const Page = async ({ params }: { params: Params }) => {
  const { slug, id } = await params
  return <PatientCasePage slug={slug} id={id} />
}

export default Page
