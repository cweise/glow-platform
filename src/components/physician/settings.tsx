"use client"

import { useState, useTransition } from "react"
import { doc, updateDoc } from "firebase/firestore"
import { getDownloadURL, ref } from "firebase/storage"
import { toast } from "sonner"
import Image from "next/image"
import { useQuery } from "@tanstack/react-query"
import { firestore, storage } from "@/lib/firebase"
import { Physician } from "@/lib/types/firestore"
import { ANAMNESIS } from "@/lib/constants"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { AnamnesisValues } from "@/lib/schemas/anamnesis"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type SettingsProps = {
  physicians: Physician<"client">[]
  isAssistant?: boolean
}

type SettingsFormProps = {
  physician: Physician<"client">
  onUpdate: (data: Partial<Physician<"client">>) => void
}

const SettingsForm: React.FC<SettingsFormProps> = ({ physician, onUpdate }) => {
  const [isAvailable, setIsAvailable] = useState(physician.available)

  // Initialize with physician's treatments or default to all true if undefined
  const defaultTreatments = Object.keys(ANAMNESIS.step1).reduce(
    (acc, key) => ({
      ...acc,
      [key]: true,
    }),
    {} as AnamnesisValues["step1"],
  )

  const [supportedTreatments, setSupportedTreatments] = useState<
    AnamnesisValues["step1"]
  >(physician.supportedTreatments || defaultTreatments)
  const [, startTransition] = useTransition()

  const handleAvailabilityChange = (checked: boolean) => {
    // Optimistic update
    setIsAvailable(checked)
    onUpdate({ available: checked })

    startTransition(async () => {
      try {
        const physicianDocRef = doc(firestore, "physicians", physician.id)
        await updateDoc(physicianDocRef, {
          available: checked,
        })
      } catch (error) {
        console.error("Error updating availability:", error)
        // Revert optimistic update
        setIsAvailable(!checked)
        onUpdate({ available: !checked })
        toast.error("Fehler beim Aktualisieren der Verfügbarkeit")
      }
    })
  }

  const handleTreatmentChange = (
    key: keyof AnamnesisValues["step1"],
    checked: boolean,
  ) => {
    const newTreatments = {
      ...supportedTreatments,
      [key]: checked,
    }

    // Optimistic update
    setSupportedTreatments(newTreatments)
    onUpdate({ supportedTreatments: newTreatments })

    startTransition(async () => {
      try {
        const physicianDocRef = doc(firestore, "physicians", physician.id)
        await updateDoc(physicianDocRef, {
          supportedTreatments: newTreatments,
        })
      } catch (error) {
        console.error("Error updating treatments:", error)
        // Revert optimistic update
        setSupportedTreatments(supportedTreatments)
        onUpdate({ supportedTreatments: supportedTreatments })
        toast.error("Fehler beim Speichern des Behandlungsspektrums")
      }
    })
  }

  return (
    <div className="space-y-8">
      {/* Availability Section */}
      <section className="bg-white px-6 py-5 rounded-xl border space-y-4">
        <h2 className="text-lg font-semibold">Verfügbarkeit</h2>
        <div className="flex items-center justify-between gap-2">
          <Label
            htmlFor="availability-switch"
            className="text-base font-medium text-neutral-600"
          >
            Verfügbar für neue Fälle
          </Label>
          <Switch
            id="availability-switch"
            checked={isAvailable}
            onCheckedChange={handleAvailabilityChange}
          />
        </div>
      </section>

      {/* Treatments Section */}
      <section className="bg-white px-6 py-5 rounded-xl border space-y-4">
        <h2 className="text-lg font-semibold">Behandlungsspektrum</h2>

        <div className="space-y-4">
          {Object.entries(ANAMNESIS.step1).map(([key, label]) => (
            <div key={key} className="flex items-center gap-3">
              <Checkbox
                id={`treatment-${key}`}
                checked={
                  supportedTreatments[key as keyof AnamnesisValues["step1"]]
                }
                onCheckedChange={(checked) =>
                  handleTreatmentChange(
                    key as keyof AnamnesisValues["step1"],
                    checked as boolean,
                  )
                }
              />
              <Label
                htmlFor={`treatment-${key}`}
                className="leading-normal font-normal cursor-pointer"
              >
                {label}
              </Label>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

const PhysicianSelectItem: React.FC<{ physician: Physician<"client"> }> = ({
  physician,
}) => {
  const { data: avatar } = useQuery({
    queryKey: ["user-avatar", physician.id],
    queryFn: async () => {
      const imageRef = ref(storage, `physicians/${physician.id}/avatar.jpg`)
      const image = await getDownloadURL(imageRef)
      return image
    },
  })

  return (
    <div className="flex items-center gap-2">
      {avatar ? (
        <Image
          unoptimized
          src={avatar}
          alt={`${physician.firstName} ${physician.lastName}`}
          width={24}
          height={24}
          className="size-6 rounded-full object-cover shrink-0"
        />
      ) : (
        <div className="size-6 rounded-full bg-neutral-200 shrink-0" />
      )}
      <span className="text-neutral-600 font-medium">
        {physician.title} {physician.firstName} {physician.lastName}
      </span>
      <span className="text-gray-600 text-xs">{physician.job}</span>
    </div>
  )
}

const SettingsComponent: React.FC<SettingsProps> = ({
  physicians: initialPhysicians,
  isAssistant,
}) => {
  const [physicians, setPhysicians] =
    useState<Physician<"client">[]>(initialPhysicians)
  const [selectedPhysicianId, setSelectedPhysicianId] = useState<string>(
    initialPhysicians[0]?.id,
  )

  const selectedPhysician = physicians.find((p) => p.id === selectedPhysicianId)

  const handlePhysicianUpdate = (data: Partial<Physician<"client">>) => {
    if (!selectedPhysician) return

    setPhysicians((prev) =>
      prev.map((p) => (p.id === selectedPhysician.id ? { ...p, ...data } : p)),
    )
  }

  return (
    <div className="container max-w-2xl py-8">
      <h1 className="text-4xl font-bold mb-8">Einstellungen</h1>

      {isAssistant && physicians.length > 0 && (
        <div className="mb-8">
          <Select
            value={selectedPhysicianId}
            onValueChange={(value) => setSelectedPhysicianId(value)}
            aria-label="Ärztin/Arzt auswählen"
          >
            <SelectTrigger>
              <SelectValue placeholder="Arzt auswählen">
                {selectedPhysician ? (
                  <PhysicianSelectItem physician={selectedPhysician} />
                ) : (
                  "Arzt auswählen"
                )}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {physicians.map((physician) => (
                <SelectItem
                  key={physician.id}
                  value={physician.id}
                  textValue={`${physician.title} ${physician.firstName} ${physician.lastName}`}
                >
                  <PhysicianSelectItem physician={physician} />
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {selectedPhysician && (
        <>
          <SettingsForm
            key={selectedPhysician.id}
            physician={selectedPhysician}
            onUpdate={handlePhysicianUpdate}
          />
        </>
      )}
    </div>
  )
}

export default SettingsComponent
