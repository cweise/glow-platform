import { UseFormReturn } from "react-hook-form"
import { useEffect, useState } from "react"
import { User, Check } from "lucide-react"
import { useQuery } from "@tanstack/react-query"
import { getDownloadURL, ref as storageRef } from "firebase/storage"
import { cx } from "class-variance-authority"
import { collection, onSnapshot, query, where } from "firebase/firestore"
import { storage, firestore } from "@/lib/firebase"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  FormField,
  FormItem,
  FormControl,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { AnamnesisValues } from "@/lib/schemas/anamnesis"
import { getPhysicianClient } from "@/lib/firebase-data"
import { Physician } from "@/lib/types/firestore"
import StepContainer from "../step-container"

const Step6: React.FC<{
  form: UseFormReturn<AnamnesisValues>
  className?: string
}> = ({ form, className }) => {
  const selectedPhysician = form.watch("step6.physician")

  const [physicians, setPhysicians] = useState<Physician[]>()

  const { data: physicianAvatars = {} } = useQuery({
    queryKey: ["user-avatar", physicians?.map((p) => p.id)],
    queryFn: async () => {
      if (!physicians) return {}
      const results = await Promise.all(
        physicians.map(async (physician) => {
          try {
            const url = await getDownloadURL(
              storageRef(storage, `physicians/${physician.id}/avatar.jpg`),
            )
            return { id: physician.id, url }
          } catch {
            return { id: physician.id, url: "" }
          }
        }),
      )
      const map: Record<string, string> = {}
      results.forEach((result) => {
        if (result.url) map[result.id] = result.url
      })
      return map
    },
    enabled: !!physicians,
  })

  useEffect(() => {
    const physiciansRef = query(
      collection(firestore, "physicians"),
      where("available", "==", true),
    )

    // Fetch physicians
    const unsubscribe = onSnapshot(physiciansRef, (snapshot) => {
      const physicians = snapshot.docs.map((doc) => getPhysicianClient(doc))
      setPhysicians(physicians)
    })

    return () => unsubscribe()
  }, [])

  // Reset selected physician if not in list (use current form value to avoid stale closure)
  useEffect(() => {
    if (
      selectedPhysician &&
      !physicians?.some((physician) => physician.id === selectedPhysician)
    ) {
      form.setValue("step6.physician", "")
    }
  }, [selectedPhysician, physicians, form])

  return (
    <StepContainer
      title="Ärztin/Arzt"
      description="Wenn gewünscht, können Sie bereits eine(n) Ärztin/Arzt auswählen."
      className={className}
    >
      <div className="mt-6 flex flex-col gap-8">
        <FormField
          control={form.control}
          name="step6.insuranceType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Versicherungsart</FormLabel>
              <FormControl>
                <RadioGroup
                  onValueChange={field.onChange}
                  value={field.value}
                  className="flex flex-col gap-2 mt-2"
                >
                  <div className="flex items-center gap-2">
                    <RadioGroupItem
                      value="statutory"
                      id="insurance-statutory"
                    />
                    <Label htmlFor="insurance-statutory">Gesetzlich</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="private" id="insurance-private" />
                    <Label htmlFor="insurance-private">Privat</Label>
                  </div>
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="step6.physician"
          render={({ field }) => (
            <FormItem>
              <fieldset>
                <FormLabel asChild>
                  <legend className="sr-only">Ärztinnen / Ärzte</legend>
                </FormLabel>
                <FormControl>
                  <div className="flex flex-col gap-3 max-w-xl">
                    <button
                      type="button"
                      onClick={() => field.onChange("")}
                      aria-labelledby="physician-any-label"
                      aria-describedby="physician-any-description"
                      className={cx(
                        "w-full flex items-center gap-3 p-3 rounded-lg text-left border transition-shadow hover:shadow-sm",
                        !field.value
                          ? "border-neutral-500 bg-neutral-100"
                          : "border-neutral-200 bg-white",
                      )}
                    >
                      <div
                        className={cx(
                          "w-12 h-12 rounded-full flex items-center justify-center text-neutral-500",
                          field.value ? "bg-neutral-100" : "bg-neutral-50",
                        )}
                      >
                        <User className="size-6" />
                      </div>
                      <div className="flex-1">
                        <div
                          className="font-semibold text-neutral-700"
                          id="physician-any-label"
                        >
                          Beliebig
                        </div>
                        <div
                          className="text-sm text-neutral-600"
                          id="physician-any-description"
                        >
                          Wird der/dem nächstverfügbaren Ärztin/Arzt zugewiesen
                        </div>
                      </div>
                      <div className="text-sm text-neutral-400">
                        {!field.value ? (
                          <Check className="size-5 text-neutral-500" />
                        ) : (
                          <span className="w-5" />
                        )}
                      </div>
                    </button>

                    {physicians
                      ?.filter((physician) => {
                        if (!physician.supportedTreatments) return true

                        const selectedTreatments = Object.entries(
                          form.getValues().step1,
                        )
                          .filter(([, selected]) => selected)
                          .map(([key]) => key)

                        return selectedTreatments.every(
                          (treatment) =>
                            physician.supportedTreatments?.[
                              treatment as keyof AnamnesisValues["step1"]
                            ],
                        )
                      })
                      .map((physician) => {
                        const avatar = physicianAvatars[physician.id]
                        const isSelected = field.value === physician.id

                        const labelId = `physician-${physician.id}-label`
                        const descriptionId = `physician-${physician.id}-description`
                        return (
                          <button
                            key={physician.id}
                            type="button"
                            onClick={() => field.onChange(physician.id)}
                            aria-labelledby={labelId}
                            aria-describedby={descriptionId}
                            className={cx(
                              "w-full flex items-center gap-3 p-3 rounded-lg text-left border transition-shadow hover:shadow-sm",
                              isSelected
                                ? "border-neutral-500 bg-neutral-100"
                                : "border-neutral-200 bg-white",
                            )}
                          >
                            <Avatar className="size-12">
                              {avatar ? (
                                <AvatarImage
                                  src={avatar}
                                  alt={`${physician.firstName} ${physician.lastName}`}
                                />
                              ) : (
                                <AvatarFallback
                                  className={
                                    isSelected
                                      ? "bg-neutral-50"
                                      : "bg-neutral-100"
                                  }
                                >
                                  {physician.firstName
                                    .slice(0, 1)
                                    .toUpperCase()}
                                  {physician.lastName.slice(0, 1)}
                                </AvatarFallback>
                              )}
                            </Avatar>
                            <div className="flex-1">
                              <div
                                className="font-semibold text-neutral-700"
                                id={labelId}
                              >
                                {physician.title} {physician.firstName}{" "}
                                {physician.lastName}
                              </div>
                              <div
                                className="text-sm text-neutral-600"
                                id={descriptionId}
                              >
                                {physician.job}
                              </div>
                            </div>
                            <div className="text-sm text-neutral-400">
                              {isSelected ? (
                                <Check className="size-5 text-neutral-500" />
                              ) : (
                                <span className="w-5" />
                              )}
                            </div>
                          </button>
                        )
                      })}
                  </div>
                </FormControl>
              </fieldset>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </StepContainer>
  )
}

export default Step6
