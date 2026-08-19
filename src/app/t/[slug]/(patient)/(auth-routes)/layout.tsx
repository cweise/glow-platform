import { requirePatientTenant } from "@/lib/tenant"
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
  const { session } = await requirePatientTenant(slug)

  return (
    <>
      <Header session={session} slug={slug} />
      <main>
        {children}
        {caseComponent}
      </main>
    </>
  )
}

export default Layout
