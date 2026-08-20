"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { ANAMNESIS } from "@/lib/constants"
import { updateTreatments } from "@/actions/tenant-settings"

type TreatmentKey = keyof typeof ANAMNESIS.step1

const TreatmentsForm: React.FC<{
  /** Aktuell angebotene Behandlungen; leer = alle. */
  selected: Record<string, boolean>
}> = ({ selected }) => {
  const [values, setValues] = useState<Record<string, boolean>>(selected)
  const [saving, setSaving] = useState(false)

  const entries = Object.entries(ANAMNESIS.step1) as [TreatmentKey, string][]

  const save = async () => {
    setSaving(true)
    const result = await updateTreatments({ treatments: values })
    setSaving(false)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    toast.success("Gespeichert")
  }

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <p className="text-neutral-600">
        Nur ausgewählte Behandlungen stehen Patient:innen im Anamnesebogen zur
        Auswahl.
      </p>

      <ul className="flex flex-col gap-3">
        {entries.map(([key, label]) => (
          <li key={key} className="flex items-start gap-3">
            <Checkbox
              id={`treatment-${key}`}
              checked={values[key] ?? false}
              onCheckedChange={(checked) =>
                setValues((state) => ({ ...state, [key]: checked === true }))
              }
            />
            <Label htmlFor={`treatment-${key}`} className="leading-snug">
              {label}
            </Label>
          </li>
        ))}
      </ul>

      <Button onClick={save} disabled={saving} className="self-start">
        {saving && <Loader2 className="animate-spin" />}
        Speichern
      </Button>
    </div>
  )
}

export default TreatmentsForm
