import PatientCasePage from "@/components/patient/case-page"

const Page = async ({
  params,
}: {
  params: Promise<{ slug: string; id: string }>
}) => {
  const { slug, id } = await params
  return <PatientCasePage slug={slug} id={id} />
}

export default Page
