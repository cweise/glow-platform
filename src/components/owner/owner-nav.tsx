"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cx } from "class-variance-authority"
import { tenantRoutes } from "@/lib/constants"

const OwnerNav: React.FC<{ slug: string }> = ({ slug }) => {
  const pathname = usePathname()
  const r = tenantRoutes(slug)

  const items = [
    { href: r.owner, label: "Praxis & Branding" },
    { href: r.ownerTreatments, label: "Behandlungen" },
    { href: r.ownerTeam, label: "Team" },
  ]

  return (
    <nav className="flex flex-wrap gap-2 border-b border-neutral-200 pb-2">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={pathname === item.href ? "page" : undefined}
          className={cx(
            "rounded-full px-4 py-2 text-sm font-medium transition-colors",
            pathname === item.href
              ? "bg-neutral-500 text-white"
              : "text-neutral-600 hover:bg-neutral-100",
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  )
}

export default OwnerNav
