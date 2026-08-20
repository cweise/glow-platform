import TenantList from "@/components/admin/tenant-list"
import { getAllTenants } from "@/lib/tenant"
import { Tenant } from "@/lib/types/firestore"

export const metadata = {
  title: "Praxen - Plattform-Verwaltung",
}

/** Server-Daten in die Client-Variante überführen (Timestamp → Date). */
const toClient = (tenant: Tenant): Tenant<"client"> => ({
  ...tenant,
  createdAt: tenant.createdAt.toDate(),
  statusUpdatedAt: tenant.statusUpdatedAt?.toDate(),
})

const Page = async () => {
  const tenants = await getAllTenants()
  const pending = tenants.filter((tenant) => tenant.status === "pending")
  const rest = tenants.filter((tenant) => tenant.status !== "pending")

  return (
    <main className="flex flex-col gap-10">
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">
          Wartet auf Freischaltung ({pending.length})
        </h2>
        <TenantList
          tenants={pending.map(toClient)}
          emptyLabel="Keine offenen Anträge."
        />
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">Alle Praxen ({rest.length})</h2>
        <TenantList tenants={rest.map(toClient)} />
      </section>
    </main>
  )
}

export default Page
