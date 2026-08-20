"use client"

import { signOut } from "firebase/auth"
import Link from "next/link"
import Image from "next/image"
import { getDownloadURL, ref } from "firebase/storage"
import { Settings, User, LogOut, Building2 } from "lucide-react"
import { useQuery } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { auth, storage } from "@/lib/firebase"
import { logout } from "@/actions/logout"
import { Session } from "@/lib/session"
import { AUTH_ROLES, tenantRoutes } from "@/lib/constants"
import { Physician, Assistant } from "@/lib/types/firestore"
import Logo from "@/assets/logo.svg"

const Header: React.FC<{
  session: Session
  user?: Physician<"client"> | Assistant<"client">
  slug: string
}> = ({ session, user, slug }) => {
  const r = tenantRoutes(slug)
  const { data: avatar } = useQuery({
    queryKey: ["user-avatar", user?.id],
    queryFn: async () => {
      const collection =
        session.role === AUTH_ROLES.physician ? "physicians" : "assistants"
      const imageRef = ref(storage, `${collection}/${user?.id}/avatar.jpg`)

      const image = await getDownloadURL(imageRef)
      return image
    },
  })

  return (
    <nav className="bg-white">
      <div className="container py-3 md:py-5 flex items-center justify-between">
        <Link
          href={
            session.role === AUTH_ROLES.physician ||
            session.role === AUTH_ROLES.assistant
              ? r.physicianDashboard
              : r.patientDashboard
          }
          aria-label={
            session.role === AUTH_ROLES.physician ||
            session.role === AUTH_ROLES.assistant
              ? "Ärztin/Arzt Dashboard"
              : "Dashboard"
          }
        >
          <Image src={Logo} alt="Logo" className="w-40 md:w-50" unoptimized />
        </Link>
        <div className="flex items-center gap-4 md:gap-8">
          {user && (
            <div className="hidden md:flex items-center gap-3">
              <Avatar className="size-10">
                <AvatarImage src={avatar} className="object-cover" />
                <AvatarFallback className="bg-neutral-100 text-neutral-500">
                  <User className="size-5" />
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-neutral-600">
                  {user.title} {user.firstName} {user.lastName}
                </span>
              </div>
            </div>
          )}
          <div className="flex items-center gap-2">
            {session.role === AUTH_ROLES.tenantOwner && (
              <Button
                asChild
                size="icon"
                variant="secondary"
                aria-label="Praxisverwaltung"
              >
                <Link href={r.owner}>
                  <Building2 />
                </Link>
              </Button>
            )}
            {user && (
              <Button asChild size="icon" aria-label="Einstellungen">
                <Link href={r.physicianSettings}>
                  <Settings />
                </Link>
              </Button>
            )}
            <Button
              onClick={async () => {
                await logout(slug)
                await signOut(auth)
              }}
              aria-label="Abmelden"
              size="icon"
              variant="secondary"
            >
              <LogOut />
            </Button>
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Header
