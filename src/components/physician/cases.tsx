"use client"

import { cx } from "class-variance-authority"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { useTransition } from "react"
import { getDownloadURL, ref } from "firebase/storage"
import Image from "next/image"
import { useQuery } from "@tanstack/react-query"
import { tenantRoutes } from "@/lib/constants"
import { Case as CaseT, Physician } from "@/lib/types/firestore"
import { storage } from "@/lib/firebase"
import { LoadingDialog } from "./loading-dialog"

type CasesProps = {
  cases: CaseT<"client">[]
  physicians: Physician<"client">[]
}

const CaseItem: React.FC<{
  caseDoc: CaseT<"client">
  physicians: Physician<"client">[]
}> = ({ caseDoc, physicians }) => {
  const router = useRouter()
  const { slug } = useParams<{ slug: string }>()
  const r = tenantRoutes(slug)
  const [isPending, startTransition] = useTransition()

  const physician = physicians.find(
    (doc) => doc.id === caseDoc.assignedPhysician,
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
        href={`${r.physicianCases}/${caseDoc.id}`}
        aria-labelledby={`case-${caseDoc.id}`}
        onClick={(e) => {
          e.preventDefault()
          startTransition(() => {
            router.push(`${r.physicianCases}/${caseDoc.id}`)
          })
        }}
      >
        <li
          className={cx(
            "grid grid-cols-6 md:grid-cols-8 gap-6 p-4 lg:p-6 rounded-2xl",
            caseDoc.status === "pending" ? "bg-white" : "bg-neutral-100",
          )}
        >
          <div className="flex items-center gap-4 col-span-6 sm:col-span-3 md:col-span-2">
            <div className="flex flex-col justify-center gap-1 flex-1 min-w-0">
              <h2
                id={`case-${caseDoc.id}`}
                className="font-semibold text-neutral-600 text-md"
              >
                {caseDoc.patient.name}
              </h2>
              <div className="text-sm font-normal text-neutral-600 truncate">
                {caseDoc.patient.email}
              </div>
            </div>
          </div>
          <div className="flex flex-col col-span-6 sm:col-span-3 md:col-span-2 justify-center gap-1">
            <div className="text-xs md:text-sm font-normal text-gray-600">
              Ausgewählte(r) Ärztin/Arzt
            </div>
            <div className="flex items-center gap-2">
              {data ? (
                <Image
                  unoptimized
                  src={data}
                  alt={
                    physician
                      ? `${physician.title ? `${physician.title} ` : ""}${physician.firstName} ${physician.lastName}`
                      : "Unbekannt"
                  }
                  width={24}
                  height={24}
                  className="size-6 rounded-full object-cover shrink-0"
                />
              ) : (
                <div className="size-6 rounded-full bg-neutral-200 shrink-0" />
              )}
              <span className="text-sm md:text-md font-medium text-neutral-800 truncate">
                {physician
                  ? `${physician.title ? `${physician.title} ` : ""}${physician.firstName} ${physician.lastName}`
                  : "Unbekannt"}
              </span>
            </div>
          </div>
          <div className="flex flex-col col-span-6 sm:col-span-3 md:col-span-2 justify-center gap-1">
            <div className="text-xs md:text-sm font-normal text-gray-600">
              Einreichungsdatum
            </div>
            <time
              dateTime={caseDoc.createdAt.toISOString()}
              className="text-sm md:text-md font-medium text-neutral-800"
            >
              {caseDoc.createdAt.toLocaleString("de-DE", {
                dateStyle: "short",
                timeStyle: "short",
              })}
            </time>
          </div>
          <div className="flex flex-col col-span-6 sm:col-span-3 md:col-span-2 justify-center gap-1">
            <div className="text-xs md:text-sm font-normal text-gray-600">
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
              <div className="text-sm md:text-md flex-1 font-medium text-neutral-800">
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
  return (
    <div className="container mt-4 mb-20">
      {cases.length > 0 ? (
        <ul className="flex flex-col gap-4">
          {cases.map((doc) => (
            <CaseItem key={doc.id} caseDoc={doc} physicians={physicians} />
          ))}
        </ul>
      ) : (
        <p className="text-center text-neutral-600 py-10">
          Keine Patientenfälle vorhanden.
        </p>
      )}
    </div>
  )
}

export default Cases
