import BrandingForm from "@/components/owner/branding-form"
import { requireTenantOwner } from "@/lib/tenant"

export const metadata = {
  title: "Praxis & Branding",
}

const Page = async ({ params }: { params: Promise<{ slug: string }> }) => {
  const { slug } = await params
  const { tenant } = await requireTenantOwner(slug)

  return (
    <main className="flex flex-col gap-6">
      <BrandingForm
        tenantId={tenant.id}
        defaultValues={{
          name: tenant.name,
          displayName: tenant.branding.displayName,
          logoUrl: tenant.branding.logoUrl ?? "",
          heroImageUrl: tenant.branding.heroImageUrl ?? "",
          primaryColor: tenant.branding.primaryColor ?? "",
          accentColor: tenant.branding.accentColor ?? "",
          contactEmail: tenant.contact.email,
          contactPhone: tenant.contact.phone ?? "",
        }}
      />
    </main>
  )
}

export default Page
