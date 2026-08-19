import PhysicianCasePage from "@/components/physician/case-page"

const Page = async ({
  params,
}: {
  params: Promise<{ slug: string; id: string }>
}) => {
  const { slug, id } = await params
  return <PhysicianCasePage slug={slug} id={id} />
}

export default Page
