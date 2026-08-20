"use client"

import { useTransition } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { updateTenantStatus } from "@/actions/admin-tenants"
import { TENANT_STATUS_LABELS, tenantPath } from "@/lib/constants"
import { Tenant, TenantStatus } from "@/lib/types/firestore"

/** Welche Statuswechsel je aktuellem Status angeboten werden. */
const ACTIONS: Record<
  TenantStatus,
  { status: TenantStatus; label: string; variant?: "outline" | "destructive" }[]
> = {
  pending: [
    { status: "trial", label: "Freischalten (Testphase)" },
    { status: "active", label: "Freischalten (aktiv)", variant: "outline" },
    { status: "rejected", label: "Ablehnen", variant: "destructive" },
  ],
  trial: [
    { status: "active", label: "Auf aktiv setzen" },
    { status: "suspended", label: "Sperren", variant: "destructive" },
  ],
  active: [{ status: "suspended", label: "Sperren", variant: "destructive" }],
  suspended: [{ status: "active", label: "Entsperren" }],
  rejected: [{ status: "pending", label: "Erneut prüfen", variant: "outline" }],
}

const STATUS_VARIANT: Record<
  TenantStatus,
  "default" | "secondary" | "destructive" | "outline"
> = {
  pending: "secondary",
  trial: "outline",
  active: "default",
  suspended: "destructive",
  rejected: "destructive",
}

const TenantList: React.FC<{
  tenants: Tenant<"client">[]
  emptyLabel?: string
}> = ({ tenants, emptyLabel = "Noch keine Praxen registriert." }) => {
  const [isPending, startTransition] = useTransition()

  const change = (tenant: Tenant<"client">, status: TenantStatus) => {
    startTransition(async () => {
      const result = await updateTenantStatus(tenant.id, status)
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      toast.success(`${tenant.name}: ${TENANT_STATUS_LABELS[status]}`)
    })
  }

  if (tenants.length === 0) {
    return <p className="text-neutral-600">{emptyLabel}</p>
  }

  return (
    <ul className="flex w-full flex-col gap-4">
      {tenants.map((tenant) => (
        <li
          key={tenant.id}
          className="flex flex-col gap-3 rounded-lg border border-neutral-200 p-4 md:flex-row md:items-center md:justify-between"
        >
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="font-semibold">{tenant.name}</span>
              <Badge variant={STATUS_VARIANT[tenant.status]} size="sm">
                {TENANT_STATUS_LABELS[tenant.status]}
              </Badge>
            </div>
            <span className="text-sm text-neutral-600">
              <code>{tenantPath(tenant.slug)}</code> · {tenant.contact.email}
              {tenant.contact.phone ? ` · ${tenant.contact.phone}` : ""}
            </span>
            <span className="text-sm text-neutral-600">
              Registriert am{" "}
              {new Intl.DateTimeFormat("de-DE", { dateStyle: "medium" }).format(
                tenant.createdAt,
              )}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {ACTIONS[tenant.status].map((action) => (
              <Button
                key={action.status}
                size="sm"
                variant={action.variant}
                disabled={isPending}
                onClick={() => change(tenant, action.status)}
              >
                {action.label}
              </Button>
            ))}
          </div>
        </li>
      ))}
    </ul>
  )
}

export default TenantList
