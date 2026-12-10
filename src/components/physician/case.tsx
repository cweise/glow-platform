"use client"

import { useRouter, usePathname, useParams } from "next/navigation"
import { useEffect, useState, useRef } from "react"
import { getStorage, ref, getDownloadURL } from "firebase/storage"
import Image from "next/image"
import { cx } from "class-variance-authority"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { Building2, Download, Loader2, Shield } from "lucide-react"
import { useQuery } from "@tanstack/react-query"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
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
import {
  answerCaseFormSchema,
  AnswerCaseFormValues,
} from "@/lib/schemas/answer-case"
import { answerCase } from "@/actions/answer-case"
import { answerTemplate } from "@/lib/answer-template"
import { useTenantBranding } from "@/components/tenant-branding-provider"
import { Assistant, Case, Physician } from "@/lib/types/firestore"
import { storage } from "@/lib/firebase"
import { Textarea } from "../ui/textarea"
import { Skeleton } from "../ui/skeleton"
import { Badge } from "../ui/badge"
import Message from "../icons/question-message"

type CaseProps = {
  caseDoc: Case<"client">
  patientPhone: string | undefined
  physicians: Physician<"client">[]
  assistants: Assistant<"client">[]
}

const CaseComponent: React.FC<CaseProps> = ({
  caseDoc,
  patientPhone,
  physicians,
  assistants,
}) => {
  const router = useRouter()
  const pathname = usePathname()
  const { slug } = useParams<{ slug: string }>()
  const r = tenantRoutes(slug)
  const isClosingRef = useRef(false)

  const [confirmationOpen, setConfirmationOpen] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)
  const [imageDialogOpen, setImageDialogOpen] = useState(false)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [carouselApi, setCarouselApi] = useState<CarouselApi>()
  const [isDialogOpen, setIsDialogOpen] = useState(true)

  // Reset dialog state when pathname changes (but not when we're closing)
  useEffect(() => {
    if (!isClosingRef.current && pathname.startsWith(r.physicianCases)) {
      setIsDialogOpen(true)
    } else {
      // Reset the closing flag for next time
      isClosingRef.current = false
    }
  }, [pathname, r.physicianCases])

  const { data: caseImages = [] } = useQuery({
    queryKey: ["case-images", caseDoc.id],
    queryFn: async () => {
      const storage = getStorage()
      const urls = await Promise.all(
        caseDoc.anamnesis.step5.images.map(async (imagePath) => {
          if (!imagePath) return null
          const imageRef = ref(storage, imagePath)
          return await getDownloadURL(imageRef)
        }),
      )
      return urls
    },
  })

  const assignedPhysician = physicians?.find(
    (doc) => doc.id === caseDoc.assignedPhysician,
  )

  const { data: assignedPhysicianAvatar } = useQuery({
    queryKey: ["user-avatar", assignedPhysician?.id],
    queryFn: async () => {
      if (!assignedPhysician) return
      const imageRef = ref(
        storage,
        `physicians/${assignedPhysician.id}/avatar.jpg`,
      )
      const image = await getDownloadURL(imageRef)
      return image
    },
  })

  const answerUser = [...physicians, ...assistants].find(
    (doc) => doc.id === caseDoc.answer?.user,
  )

  const { data: answerUserAvatar } = useQuery({
    queryKey: ["user-avatar", answerUser?.id],
    queryFn: async () => {
      if (!answerUser) return
      const imageRef = ref(storage, `physicians/${answerUser.id}/avatar.jpg`)
      try {
        const image = await getDownloadURL(imageRef)
        return image
      } catch {
        // Try assistant avatar
        const assistantImageRef = ref(
          storage,
          `assistants/${answerUser.id}/avatar.jpg`,
        )
        const image = await getDownloadURL(assistantImageRef)
        return image
      }
    },
  })

  useEffect(() => {
    if (!carouselApi) return

    carouselApi.scrollTo(selectedImageIndex, true)
  }, [carouselApi, selectedImageIndex, imageDialogOpen])

  const Item: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div className="flex flex-col gap-1">{children}</div>
  )
  const Label: React.FC<{ children: string }> = ({ children }) => (
    <h2 className="font-medium text-sm text-neutral-600 ">{children}</h2>
  )
  const Value: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div className="text-gray-500 text-xs font-medium whitespace-pre-wrap">
      {children}
    </div>
  )

  const handleDownloadPdf = async () => {
    setIsDownloading(true)
    try {
      const response = await fetch(`/api/cases/${caseDoc.id}/pdf`)
      if (!response.ok) throw new Error("Failed to generate PDF")
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `fall-${caseDoc.id}.pdf`
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      toast.error("Fehler beim Erstellen des PDFs")
    } finally {
      setIsDownloading(false)
    }
  }

  const branding = useTenantBranding()
  const form = useForm<AnswerCaseFormValues>({
    resolver: zodResolver(answerCaseFormSchema),
    defaultValues: {
      title: caseDoc.answer?.title || "",
      recommendedAction:
        caseDoc.answer?.recommendedAction ||
        answerTemplate({
          physicianName: assignedPhysician
            ? `${assignedPhysician.title ? `${assignedPhysician.title} ` : ""}${assignedPhysician.firstName} ${assignedPhysician.lastName}`
            : "Arzt/Ärztin",
          practiceName: branding.name,
          phone: branding.contactPhone,
          email: branding.contactEmail,
        }),
      treatmentsRequired: caseDoc.answer?.treatmentsRequired || "",
      estimatedCosts: caseDoc.answer?.estimatedCosts || "",
    },
  })

  const onSubmit = async (data: AnswerCaseFormValues) => {
    if (!confirmationOpen) {
      setConfirmationOpen(true)
      return
    }

    const result = await answerCase(caseDoc.id, data)

    if (result.ok) {
      setConfirmationOpen(false)
      toast.success("Antwort erfolgreich gesendet")
      router.refresh()
    } else {
      console.error(result.error)
      toast.error("Fehler beim Senden der Antwort")
    }
  }

  return (
    <div>
      <Dialog
        open={isDialogOpen}
        onOpenChange={(open) => {
          if (!open) {
            isClosingRef.current = true
            setIsDialogOpen(false)
            router.push(r.physicianDashboard)
          }
        }}
      >
        <DialogContent
          aria-describedby={undefined}
          className="p-0 w-full max-w-screen sm:max-w-screen md:max-w-[calc(100%-2rem)] max-h-[calc(100dvh-3.5rem)] md:max-h-[calc(100dvh-5rem)] xl:max-w-[calc(var(--breakpoint-xl)-2rem)] h-full md:h-auto overflow-visible translate-y-[calc(-50%+0.5rem)] md:translate-y-[calc(-50%+1.5rem)] my-6 md:my-0 mx-auto"
          /* 
          tabIndex={undefined} fixes a focus issue for a form inside a Dialog.
          When tabbing through the form, the focus would always jumps back to the Dialog element if the input element has not had focus before.
          https://github.com/shadcn-ui/ui/issues/1288
         */
          tabIndex={undefined}
        >
          <div className="flex flex-col md:grid md:grid-cols-2 rounded-l-2xl rounded-br-2xl overflow-y-auto md:overflow-hidden md:max-h-[calc(100dvh-5rem)]">
            <div className="px-4 sm:px-5 md:px-6 lg:px-7 xl:px-8 pt-5 md:pt-6 xl:pt-7 pb-8 md:pb-7 md:overflow-y-auto">
              <div className="flex flex-col gap-11 md:gap-11 xl:gap-10">
                <div className="flex items-center gap-4 justify-between">
                  <DialogHeader>
                    <DialogTitle className="text-md sm:text-lg font-semibold text-neutral-500 md:text-xl lg:text-2xl xl:text-3xl">
                      Patientendaten
                    </DialogTitle>
                  </DialogHeader>
                  <div className="flex items-center gap-2.5">
                    <div
                      className={cx(
                        "size-3 rounded-full",
                        caseDoc.status === "pending"
                          ? "bg-yellow-500"
                          : "bg-green-500",
                      )}
                    />
                    <div className="text-xs font-medium text-neutral-600 md:text-sm">
                      {caseDoc.status === "pending"
                        ? "Ausstehend"
                        : "Abgeschlossen"}
                    </div>
                  </div>
                </div>
                <div className="flex justify-between gap-6 flex-wrap">
                  <Item>
                    <Label>Name</Label>
                    <Value>{caseDoc.patient.name}</Value>
                  </Item>
                  <Item>
                    <Label>Telefon</Label>
                    <Value>{patientPhone}</Value>
                  </Item>
                  {caseDoc.anamnesis.step6.insuranceType && (
                    <Item>
                      <Label>Versicherung</Label>
                      <Value>
                        {caseDoc.anamnesis.step6.insuranceType === "private" ? (
                          <Badge variant="secondary" size="sm">
                            <Shield className="shrink-0" />
                            Privat
                          </Badge>
                        ) : (
                          <Badge variant="secondary" size="sm">
                            <Building2 className="shrink-0" />
                            Gesetzlich
                          </Badge>
                        )}
                      </Value>
                    </Item>
                  )}
                  <Item>
                    <Label>Einreichungsdatum</Label>
                    <Value>
                      <time dateTime={caseDoc.createdAt.toISOString()}>
                        {caseDoc.createdAt.toLocaleString("de-DE", {
                          dateStyle: "short",
                          timeStyle: "short",
                        })}
                      </time>
                    </Value>
                  </Item>
                  <Item>
                    <Label>Ausgewählte(r) Ärztin/Arzt</Label>
                    <div className="flex items-center gap-2 mt-1">
                      {assignedPhysicianAvatar ? (
                        <div className="relative size-6 rounded-full overflow-hidden">
                          <Image
                            unoptimized
                            src={assignedPhysicianAvatar}
                            alt={
                              assignedPhysician
                                ? `${assignedPhysician.title} ${assignedPhysician.firstName} ${assignedPhysician.lastName}`
                                : "Unbekannt"
                            }
                            className="object-cover"
                            width={24}
                            height={24}
                          />
                        </div>
                      ) : (
                        <div className="size-6 rounded-full bg-neutral-200" />
                      )}
                      <Value>
                        {assignedPhysician
                          ? `${assignedPhysician.title ? `${assignedPhysician.title} ` : ""}${assignedPhysician.firstName} ${assignedPhysician.lastName}`
                          : "Unbekannt"}
                      </Value>
                    </div>
                  </Item>
                </div>
              </div>
              <hr className="mt-2 md:mt-3 mb-6 md:mb-5 lg:mb-4 xl:mb-3.5" />
              <div className="flex flex-col gap-4 md:gap-5 xl:gap-6">
                <Item>
                  <Label>Interessensgebiet</Label>
                  <Value>
                    <ul
                      className={
                        Object.values(caseDoc.anamnesis.step1).filter(Boolean)
                          .length > 1
                          ? "list-disc ps-3 space-y-1"
                          : undefined
                      }
                    >
                      {Object.entries(caseDoc.anamnesis.step1)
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
                  </Value>
                </Item>
                <Item>
                  <Label>Behandlungen und Produkte in der Vergangenheit</Label>
                  <Value>
                    {caseDoc.anamnesis.step2.pastTreatmentsProducts}
                  </Value>
                </Item>
                {caseDoc.anamnesis.step2.pastTreatmentsDate && (
                  <Item>
                    <Label>Datum der bisherigen Behandlungen</Label>
                    <Value>{caseDoc.anamnesis.step2.pastTreatmentsDate}</Value>
                  </Item>
                )}
                <Item>
                  <Label>Vorerkrankungen</Label>
                  <Value>
                    <ul
                      className={
                        Object.values(caseDoc.anamnesis.step3).filter(Boolean)
                          .length > 1
                          ? "list-disc ps-3 space-y-1"
                          : undefined
                      }
                    >
                      {Object.entries(caseDoc.anamnesis.step3)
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
                  </Value>
                </Item>
                <Item>
                  <Label>Behandlungsgrund</Label>
                  <Value>{caseDoc.anamnesis.step4.treatmentReason}</Value>
                </Item>
                {caseDoc.anamnesis.step5.images.length > 0 && (
                  <Item>
                    <Label>Bilder</Label>
                    <ul className="flex gap-3 mt-3 flex-wrap">
                      {caseDoc.anamnesis.step5.images.map((image, i) => {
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
                  </Item>
                )}
              </div>
            </div>
            <div className="grow bg-neutral-50 px-4 sm:px-5 md:px-6 lg:px-7 xl:px-8 pt-5 md:pt-6 xl:pt-7 pb-8 md:pb-7 flex flex-col gap-8 md:overflow-y-auto">
              <h2 className="text-md sm:text-lg font-semibold text-neutral-500 md:text-xl lg:text-2xl xl:text-3xl">
                Nachricht
              </h2>
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="flex flex-col gap-6"
                >
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Titel</FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            className="field-sizing-content min-h-auto"
                            disabled={!!caseDoc.answer}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex flex-col gap-3">
                    <FormField
                      control={form.control}
                      name="recommendedAction"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Unser Plan für Sie</FormLabel>
                          <FormControl>
                            <Textarea
                              {...field}
                              className="field-sizing-content"
                              disabled={!!caseDoc.answer}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    {caseDoc.answer && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleDownloadPdf}
                        disabled={isDownloading}
                      >
                        {isDownloading ? (
                          <Loader2 className="animate-spin" />
                        ) : (
                          <Download />
                        )}
                        PDF herunterladen
                      </Button>
                    )}
                  </div>
                  {(!caseDoc.answer || caseDoc.answer?.treatmentsRequired) && (
                    <FormField
                      control={form.control}
                      name="treatmentsRequired"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Anzahl der erforderlichen Behandlungen
                          </FormLabel>
                          <FormControl>
                            <Textarea
                              {...field}
                              className="field-sizing-content min-h-auto"
                              disabled={!!caseDoc.answer}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                  {(!caseDoc.answer || caseDoc.answer?.estimatedCosts) && (
                    <FormField
                      control={form.control}
                      name="estimatedCosts"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Geschätzte Gesamtkosten</FormLabel>
                          <FormControl>
                            <Textarea
                              {...field}
                              className="field-sizing-content min-h-auto"
                              disabled={!!caseDoc.answer}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                  {!caseDoc.answer ? (
                    <Button type="submit">Senden</Button>
                  ) : (
                    <div className="text-sm text-neutral-500">
                      <span>
                        Beantwortet am{" "}
                        <time dateTime={caseDoc.answer.createdAt.toISOString()}>
                          {caseDoc.answer.createdAt.toLocaleString("de-DE", {
                            dateStyle: "short",
                            timeStyle: "short",
                          })}
                        </time>
                      </span>
                      <div className="flex items-center gap-2">
                        <span>von</span>
                        <div className="flex items-center gap-2">
                          {answerUserAvatar ? (
                            <div className="relative size-6 rounded-full overflow-hidden">
                              <Image
                                unoptimized
                                src={answerUserAvatar}
                                alt={
                                  answerUser
                                    ? `${answerUser.title ? `${answerUser.title} ` : ""}${answerUser.firstName} ${answerUser.lastName}`
                                    : "Unbekannt"
                                }
                                fill
                                className="object-cover shrink-0"
                              />
                            </div>
                          ) : (
                            <div className="size-6 rounded-full bg-neutral-200 shrink-0" />
                          )}
                          <span>
                            {answerUser
                              ? `${answerUser.title ? `${answerUser.title} ` : ""}${answerUser.firstName} ${answerUser.lastName}`
                              : "Unbekannt"}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  <Dialog
                    open={confirmationOpen}
                    onOpenChange={setConfirmationOpen}
                  >
                    <DialogTrigger asChild></DialogTrigger>
                    <DialogContent className="pt-0">
                      <DialogHeader className="gap-6">
                        <DialogTitle className="text-3xl text-center flex flex-col items-center">
                          <Message />
                          Möchten Sie wirklich abschicken?
                        </DialogTitle>
                        <div className="flex flex-col items-center justify-center gap-6">
                          <DialogDescription className="text-center">
                            Drücken Sie Ja, um Antwort zu senden, oder
                            Abbrechen, um zur offenen Anfrage zurückzukehren
                          </DialogDescription>
                          <div className="flex flex-col w-full sm:flex-row items-center gap-2 px-0 md:px-6 lg:px-8 xl:px-10">
                            <Button
                              variant="outline"
                              onClick={() => {
                                setConfirmationOpen(false)
                              }}
                              className="flex-1 w-full"
                            >
                              Abbrechen
                            </Button>
                            <Button
                              onClick={() => {
                                form.handleSubmit(onSubmit)()
                              }}
                              disabled={form.formState.isSubmitting}
                              className="flex-1 w-full"
                            >
                              {form.formState.isSubmitting && (
                                <Loader2 className="animate-spin" />
                              )}
                              Ja
                            </Button>
                          </div>
                        </div>
                      </DialogHeader>
                    </DialogContent>
                  </Dialog>
                </form>
              </Form>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Image Gallery Dialog */}
      <Dialog open={imageDialogOpen} onOpenChange={setImageDialogOpen}>
        <DialogContent className="sm:max-w-[calc(100%-2rem)] rounded-b-2xl lg:max-w-screen-lg">
          <DialogHeader>
            <DialogTitle className="text-center">Patientenbilder</DialogTitle>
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
