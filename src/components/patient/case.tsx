"use client"

import { useRouter, usePathname, useParams } from "next/navigation"
import { useEffect, useState, useRef } from "react"
import { getStorage, ref, getDownloadURL } from "firebase/storage"
import Image from "next/image"
import { useQuery } from "@tanstack/react-query"
import { Clock, Plus } from "lucide-react"
import Link from "next/link"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel"
import { ANAMNESIS, tenantRoutes } from "@/lib/constants"
import { Case, Physician } from "@/lib/types/firestore"
import { storage } from "@/lib/firebase"
import { Skeleton } from "../ui/skeleton"
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar"

type CaseProps = {
  doc: Case<"client">
  physician: Physician<"client"> | undefined
}

const CaseComponent: React.FC<CaseProps> = ({ doc, physician }) => {
  const router = useRouter()
  const pathname = usePathname()
  const { slug } = useParams<{ slug: string }>()
  const r = tenantRoutes(slug)
  const isClosingRef = useRef(false)

  const [imageDialogOpen, setImageDialogOpen] = useState(false)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [carouselApi, setCarouselApi] = useState<CarouselApi>()
  const [isDialogOpen, setIsDialogOpen] = useState(true)

  // Reset dialog state when pathname changes (but not when we're closing)
  useEffect(() => {
    if (!isClosingRef.current && pathname.startsWith(r.patientCases)) {
      setIsDialogOpen(true)
    } else {
      // Reset the closing flag for next time
      isClosingRef.current = false
    }
  }, [pathname, r.patientCases])

  const { data: caseImages = [] } = useQuery({
    queryKey: ["case-images", doc.id],
    queryFn: async () => {
      const storage = getStorage()
      const urls = await Promise.all(
        doc.anamnesis.step5.images.map(async (imagePath) => {
          if (!imagePath) return null

          const imageRef = ref(storage, imagePath)
          return await getDownloadURL(imageRef)
        }),
      )
      return urls
    },
  })

  const { data: physicianAvatar } = useQuery({
    queryKey: ["user-avatar", physician?.id],
    queryFn: async () => {
      if (!physician) return
      const imageRef = ref(storage, `physicians/${physician.id}/avatar.jpg`)
      return await getDownloadURL(imageRef)
    },
    enabled: !!physician,
  })

  useEffect(() => {
    if (!carouselApi) return

    carouselApi.scrollTo(selectedImageIndex, true)
  }, [carouselApi, selectedImageIndex, imageDialogOpen])

  const RequestItem: React.FC<{ children: React.ReactNode }> = ({
    children,
  }) => <div className="flex flex-col gap-1">{children}</div>
  const RequestLabel: React.FC<{ children: string }> = ({ children }) => (
    <h2 className="text-sm font-medium text-neutral-600">{children}</h2>
  )
  const RequestValue: React.FC<{ children: React.ReactNode }> = ({
    children,
  }) => (
    <div className="text-xs text-gray-600 whitespace-pre-wrap">{children}</div>
  )

  const ResponseItem: React.FC<{ children: React.ReactNode }> = ({
    children,
  }) => <div className="flex flex-col gap-1">{children}</div>
  const ResponseLabel: React.FC<{ children: string }> = ({ children }) => (
    <h2 className="font-semibold text-md">{children}</h2>
  )
  const ResponseValue: React.FC<{ children: React.ReactNode }> = ({
    children,
  }) => <div className="text-black whitespace-pre-wrap">{children}</div>

  return (
    <div>
      <Dialog
        open={isDialogOpen}
        onOpenChange={(open) => {
          if (!open) {
            isClosingRef.current = true
            setIsDialogOpen(false)
            router.push(r.patientDashboard)
          }
        }}
      >
        <DialogContent
          aria-describedby={undefined}
          className="p-0 w-full max-w-screen sm:max-w-screen md:max-w-[calc(100%-2rem)] max-h-[calc(100dvh-3.5rem)] md:max-h-[calc(100dvh-5rem)] xl:max-w-[calc(var(--breakpoint-xl)-2rem)] h-full md:h-auto overflow-visible translate-y-[calc(-50%+0.5rem)] md:translate-y-[calc(-50%+1.5rem)] my-6 md:my-0 mx-auto"
        >
          <div className="flex flex-col md:grid md:grid-cols-[3fr_2fr] rounded-l-2xl md:gap-4 rounded-br-2xl overflow-y-auto md:overflow-hidden md:max-h-[calc(100dvh-5rem)] ">
            <div className="md:overflow-y-auto p-4 pb-0 md:p-4 md:pe-0 lg:p-8 lg:pe-0">
              {doc.answer ? (
                <div className="flex flex-col gap-8">
                  <DialogHeader className="items-start text-left">
                    <DialogTitle className="text-3xl md:text-6xl mb-6">
                      {doc.answer.title}
                    </DialogTitle>
                    <DialogDescription className="space-y-4">
                      <ResponseItem>
                        <ResponseLabel>Unser Plan für Sie</ResponseLabel>
                        <ResponseValue>
                          {doc.answer.recommendedAction}
                        </ResponseValue>
                      </ResponseItem>
                      {doc.answer.treatmentsRequired && (
                        <ResponseItem>
                          <ResponseLabel>
                            Anzahl der erforderlichen Behandlungen
                          </ResponseLabel>
                          <ResponseValue>
                            {doc.answer.treatmentsRequired}
                          </ResponseValue>
                        </ResponseItem>
                      )}
                      {doc.answer.estimatedCosts && (
                        <ResponseItem>
                          <ResponseLabel>Geschätzte Kosten</ResponseLabel>
                          <ResponseValue>
                            {doc.answer.estimatedCosts}
                          </ResponseValue>
                        </ResponseItem>
                      )}
                    </DialogDescription>
                  </DialogHeader>
                  {physician && (
                    <div className="flex flex-col gap-4">
                      <h3 className="font-semibold text-md">
                        Behandelnde Ärzt*in
                      </h3>
                      <div className="flex gap-4">
                        <Avatar className="size-14">
                          <AvatarImage
                            src={physicianAvatar}
                            alt={`${physician.firstName} ${physician.lastName}`}
                          />
                          <AvatarFallback>
                            {physician.firstName.slice(0, 1).toUpperCase()}
                            {physician.lastName.slice(0, 1).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-semibold text-md">
                            {physician.title} {physician.firstName}{" "}
                            {physician.lastName}
                          </div>
                          <div>{physician.job}</div>
                        </div>
                      </div>
                    </div>
                  )}
                  <div className="bg-neutral-500 text-neutral-50 -mx-4 md:mx-0 px-4 py-8 md:p-4 lg:p-6 md:rounded-2xl @container">
                    <h3 className="font-semibold text-md mb-3">
                      Wie geht es weiter?
                    </h3>
                    <div className="flex justify-between items-start @md:items-center gap-6 flex-col @md:flex-row">
                      <p>
                        Bitte befolgen Sie die Handlungsempfehlungen Ihres
                        Arztes oder Ihrer Ärztin. Sollten sich Ihre Symptome
                        trotz Therapie nicht verbessern, können Sie einen neuen
                        Fall zur Abklärung erstellen.
                      </p>
                      <Button variant="secondary" size="lg" asChild>
                        <Link
                          href={r.patientForm}
                          onClick={() => setIsDialogOpen(false)}
                        >
                          <Plus />
                          Neuer Fall
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <DialogHeader className="flex flex-col items-center gap-3 justify-center h-full pt-6 pb-8">
                  <div
                    aria-hidden
                    className="size-14 bg-orange-100 rounded-full flex items-center justify-center shrink-0"
                  >
                    <Clock className="text-yellow-500" />
                  </div>
                  <DialogTitle>In Bearbeitung</DialogTitle>
                  <DialogDescription className=" text-balance">
                    Ihre Anfrage wird spätestens in 5-7 Tagen beantwortet
                  </DialogDescription>
                </DialogHeader>
              )}
            </div>
            <div className="md:overflow-y-auto grow pt-0 md:p-4 md:ps-0 lg:p-8 lg:ps-0 ">
              <div className="bg-neutral-100 p-4 lg:p-6 md:rounded-2xl min-h-full">
                <h2 className="text-xl md:text-3xl mb-4 font-semibold">
                  Patientendaten
                </h2>
                <div className="flex justify-between gap-4 flex-wrap">
                  <RequestItem>
                    <RequestLabel>Name</RequestLabel>
                    <RequestValue>{doc.patient.name}</RequestValue>
                  </RequestItem>
                  <RequestItem>
                    <RequestLabel>Einreichungsdatum</RequestLabel>
                    <RequestValue>
                      <time dateTime={doc.createdAt.toISOString()}>
                        {doc.createdAt.toLocaleString("de-DE", {
                          dateStyle: "short",
                          timeStyle: "short",
                        })}
                      </time>
                    </RequestValue>
                  </RequestItem>
                </div>
                <hr className="border-gray-300 my-3" />
                <div className="flex flex-col gap-4">
                  <RequestItem>
                    <RequestLabel>Interessensgebiet</RequestLabel>
                    <RequestValue>
                      <ul
                        className={
                          Object.values(doc.anamnesis.step1).filter(Boolean)
                            .length > 1
                            ? "list-disc ps-3 space-y-1"
                            : undefined
                        }
                      >
                        {Object.entries(doc.anamnesis.step1)
                          .filter(Boolean)
                          .map(
                            ([key, value]) =>
                              value && (
                                <li key={key}>
                                  {
                                    ANAMNESIS.step1[
                                      key as keyof typeof ANAMNESIS.step1
                                    ]
                                  }
                                </li>
                              ),
                          )}
                      </ul>
                    </RequestValue>
                  </RequestItem>
                  <RequestItem>
                    <RequestLabel>
                      Behandlungen und Produkte in der Vergangenheit
                    </RequestLabel>
                    <RequestValue>
                      {doc.anamnesis.step2.pastTreatmentsProducts}
                    </RequestValue>
                  </RequestItem>
                  {doc.anamnesis.step2.pastTreatmentsDate && (
                    <RequestItem>
                      <RequestLabel>
                        Datum der bisherigen Behandlungen
                      </RequestLabel>
                      <RequestValue>
                        {doc.anamnesis.step2.pastTreatmentsDate}
                      </RequestValue>
                    </RequestItem>
                  )}
                  {Object.values(doc.anamnesis.step3).some(
                    (value) => value,
                  ) && (
                    <RequestItem>
                      <RequestLabel>Vorerkrankungen</RequestLabel>
                      <RequestValue>
                        <ul
                          className={
                            Object.values(doc.anamnesis.step3).filter(Boolean)
                              .length > 1
                              ? "list-disc ps-3 space-y-1"
                              : undefined
                          }
                        >
                          {Object.entries(doc.anamnesis.step3)
                            .filter(Boolean)
                            .map(
                              ([key, value]) =>
                                value && (
                                  <li key={key}>
                                    {
                                      ANAMNESIS.step3[
                                        key as keyof typeof ANAMNESIS.step3
                                      ]
                                    }
                                  </li>
                                ),
                            )}
                        </ul>
                      </RequestValue>
                    </RequestItem>
                  )}
                  <RequestItem>
                    <RequestLabel>Behandlungsgrund</RequestLabel>
                    <RequestValue>
                      {doc.anamnesis.step4.treatmentReason}
                    </RequestValue>
                  </RequestItem>
                  {doc.anamnesis.step5.images.length > 0 && (
                    <RequestItem>
                      <RequestLabel>Bilder</RequestLabel>
                      <ul className="flex gap-3 flex-wrap">
                        {doc.anamnesis.step5.images.map((image, i) => {
                          const imageUrl = caseImages[i]
                          return (
                            <li key={image} className="size-24 relative">
                              {imageUrl ? (
                                <button
                                  onMouseDown={(e) => {
                                    e.preventDefault()
                                    setSelectedImageIndex(i)
                                    setImageDialogOpen(true)
                                  }}
                                  onClick={(e) => {
                                    // This is needed due to the tabIndex=undefined workaround at the DialogContent
                                    // Only prevent default for mouse clicks, not keyboard
                                    if (e.detail !== 0) {
                                      e.preventDefault()
                                      e.stopPropagation()
                                    } else {
                                      // Keyboard activation (Enter/Space)
                                      setSelectedImageIndex(i)
                                      setImageDialogOpen(true)
                                    }
                                  }}
                                  className="relative focus-visible:outline-hidden focus-visible:ring-2 size-24 overflow-hidden rounded hover:opacity-80 transition-opacity focus-visible:ring-offset-2 "
                                  aria-label={`Patientenbild ${i + 1}`}
                                >
                                  <Image
                                    unoptimized
                                    src={imageUrl}
                                    alt=""
                                    fill
                                    style={{ objectFit: "cover" }}
                                  />
                                </button>
                              ) : (
                                <Skeleton className="size-24" />
                              )}
                            </li>
                          )
                        })}
                      </ul>
                    </RequestItem>
                  )}
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Image Gallery Dialog */}
      <Dialog open={imageDialogOpen} onOpenChange={setImageDialogOpen}>
        <DialogContent className="sm:max-w-[calc(100%-2rem)] rounded-b-2xl lg:max-w-screen-lg">
          <DialogHeader>
            <DialogTitle>Patientenbilder</DialogTitle>
          </DialogHeader>
          <div className="flex justify-center px-12">
            <Carousel className="w-full" setApi={setCarouselApi}>
              <CarouselContent aria-describedby={undefined}>
                {caseImages.map((imageUrl, index) => (
                  <CarouselItem
                    key={index}
                    className="flex items-center justify-center"
                  >
                    {imageUrl && (
                      <Image
                        unoptimized
                        src={imageUrl}
                        alt={`Patient image ${index + 1}`}
                        width={100}
                        height={100}
                        className="rounded-lg w-fit h-fit object-cover max-h-[calc(70dvh-2rem)]"
                      />
                    )}
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious />
              <CarouselNext />
            </Carousel>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default CaseComponent
