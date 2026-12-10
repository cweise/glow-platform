"use client"

import Link from "next/link"
import Image from "next/image"
import { cx } from "class-variance-authority"
import { Clock, Plus } from "lucide-react"
import { getDownloadURL, ref } from "firebase/storage"
import { useParams, useRouter } from "next/navigation"
import { useTransition } from "react"
import { useQuery } from "@tanstack/react-query"
import { ANAMNESIS, tenantRoutes } from "@/lib/constants"
import { storage } from "@/lib/firebase"
import { Case, Physician } from "@/lib/types/firestore"
import { useTenantBranding } from "@/components/tenant-branding-provider"
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar"
import { Button } from "../ui/button"
import { LoadingDialog } from "./loading-dialog"

type CasesProps = {
  cases: Case<"client">[]
  physicians: Physician<"client">[]
}

const CaseComponent: React.FC<{
  caseDoc: Case<"client">
  physicians: Physician<"client">[]
}> = ({ caseDoc, physicians }) => {
  const router = useRouter()
  const { slug } = useParams<{ slug: string }>()
  const r = tenantRoutes(slug)
  const [isPending, startTransition] = useTransition()

  const physician = physicians.find(
    (physician) => physician.id === caseDoc.assignedPhysician,
  )

  const { data } = useQuery({
    queryKey: ["user-avatar", physician?.id],
    queryFn: async () => {
      if (!physician) return

      const imageRef = ref(storage, `physicians/${physician.id}/avatar.jpg`)
      const image = await getDownloadURL(imageRef)
      return image
    },
  })

  return (
    <>
      <Link
        href={`${r.patientCases}/${caseDoc.id}`}
        aria-labelledby={`case-${caseDoc.id}`}
        onClick={(e) => {
          e.preventDefault()
          startTransition(() => {
            router.push(`${r.patientCases}/${caseDoc.id}`)
          })
        }}
      >
        <li
          className={cx(
            "grid sm:grid-cols-2 lg:grid-cols-11 gap-6 p-4 lg:p-6 rounded-2xl",
            caseDoc.status === "pending" ? "bg-white" : "bg-neutral-100",
          )}
        >
          <div className="flex items-center gap-4 lg:col-span-3">
            {physician ? (
              <Avatar className="size-14">
                <AvatarImage
                  src={data}
                  alt={`${physician.firstName} ${physician.lastName}`}
                />
                <AvatarFallback>
                  {physician.firstName.slice(0, 1).toUpperCase()}
                  {physician.lastName.slice(0, 1).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            ) : (
              <div
                aria-hidden
                className="size-14 bg-orange-100 rounded-full flex items-center justify-center shrink-0"
              >
                <Clock className="text-yellow-500" />
              </div>
            )}

            <div className="flex flex-col justify-center gap-1 flex-1 min-w-0">
              <h2
                id={`case-${caseDoc.id}`}
                className="font-semibold text-neutral-600 text-md"
              >
                {physician
                  ? physician.title +
                    " " +
                    physician.firstName +
                    " " +
                    physician.lastName
                  : "In Bearbeitung"}
              </h2>
              <div className="text-sm font-normal text-neutral-600">
                {physician
                  ? physician.job
                  : "Ihre Anfrage wird spätestens in 5-7 Tagen beantwortet."}
              </div>
            </div>
          </div>
          <div className="flex flex-col justify-center gap-1 lg:col-span-4">
            <div className={cx("text-xs lg:text-sm font-normal text-gray-600")}>
              Interessengebiet
            </div>
            <div className="text-sm lg:text-md font-medium text-neutral-800">
              {Object.entries(caseDoc.anamnesis.step1)
                .filter(([, value]) => value)
                .map(
                  ([key]) =>
                    ANAMNESIS.step1[key as keyof typeof ANAMNESIS.step1],
                )
                .join(", ")}
            </div>
          </div>
          <div className="flex flex-col justify-center gap-1 lg:col-span-2">
            <div className="text-xs lg:text-sm font-normal text-gray-600">
              Einreichungsdatum
            </div>
            <time
              className="text-sm lg:text-md font-medium text-neutral-800"
              dateTime={caseDoc.createdAt.toISOString()}
            >
              {new Date(caseDoc.createdAt).toLocaleString("de-DE", {
                dateStyle: "short",
                timeStyle: "short",
              })}
            </time>
          </div>
          <div className="flex flex-col justify-center gap-1 lg:col-span-2">
            <div className="text-xs lg:text-sm font-normal text-gray-600">
              Status
            </div>
            <div className="flex items-center gap-2">
              <div
                className={cx(
                  "size-3 shrink-0 rounded-full",
                  caseDoc.status === "pending"
                    ? "bg-yellow-500"
                    : "bg-green-500",
                )}
              />
              <div className="text-sm lg:text-md flex-1 font-medium text-neutral-800">
                {caseDoc.status === "pending" ? "Ausstehend" : "Abgeschlossen"}
              </div>
            </div>
          </div>
        </li>
      </Link>
      {isPending && (
        <LoadingDialog
          onClose={() => {
            if (typeof window !== "undefined") {
              router.replace(window.location.href, { scroll: false })
            }
          }}
        />
      )}
    </>
  )
}

const Cases: React.FC<CasesProps> = ({ cases, physicians }) => {
  const { slug } = useParams<{ slug: string }>()
  const branding = useTenantBranding()
  const r = tenantRoutes(slug)
  return (
    <section className="container mb-10">
      <div className="flex items-center justify-between my-4 md:my-8 flex-wrap gap-4">
        {cases.length > 0 && (
          <Button asChild variant="outline">
            <Link
              href={r.patientForm}
              className="flex items-center gap-2 h-full"
            >
              <Plus />
              Neuen Fall erstellen
            </Link>
          </Button>
        )}
      </div>

      {cases.length === 0 && (
        <article className="rounded-2xl overflow-hidden mb-8 relative">
          {branding.heroImageUrl && (
            <Image
              src={branding.heroImageUrl}
              alt={`${branding.name} – das Team`}
              width={1248}
              height={450}
              className="max-h-[250px] md:min-h-[400px] md:max-h-[450px] w-full object-cover"
              unoptimized
            />
          )}
          <div className="bg-neutral-100 top-0 left-0 bottom-0 flex flex-col p-6 lg:p-8 items-start justify-center">
            <h2 className="text-2xl font-semibold text-neutral-800 mb-4">
              Willkommen bei {branding.name}
            </h2>
            <p className="text-neutral-600 leading-relaxed text-balance mb-6">
              Schön, dass Sie sich mit Ihrem Anliegen an uns wenden. Unser
              Ärzteteam berät Sie individuell zu allen Fragen der ästhetischen
              Dermatologie. Bitte wählen Sie, bei wem Sie sich beraten lassen
              möchten – wir melden uns in spätestens 5-7 Tagen mit einem
              passenden Behandlungsplan.
            </p>
            <Button asChild variant={"outline"}>
              <Link href={r.patientForm} className="flex items-center gap-2">
                <Plus />
                Ersten Fall erstellen
              </Link>
            </Button>
          </div>
        </article>
      )}

      <ul className="flex flex-col gap-4">
        {cases.map((doc) => {
          return (
            <CaseComponent key={doc.id} caseDoc={doc} physicians={physicians} />
          )
        })}
      </ul>
    </section>
  )
}

export default Cases
