"use client"

import { useState } from "react"
import Image from "next/image"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { getDownloadURL, ref, uploadBytes } from "firebase/storage"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { storage } from "@/lib/firebase"
import { updateBranding } from "@/actions/tenant-settings"
import {
  DEFAULT_PRIMARY_COLOR,
  DEFAULT_PRIMARY_FOREGROUND,
  readableForeground,
  safeHexColor,
} from "@/lib/branding"
import { BrandingValues, brandingSchema } from "@/lib/schemas/tenant-settings"

const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const ACCEPTED_IMAGES = "image/png,image/jpeg,image/svg+xml,image/webp"

/** Farbfeld: Text-Eingabe (#RRGGBB) plus nativer Farbwähler. */
const ColorInput: React.FC<
  React.ComponentProps<typeof Input> & { value?: string }
> = ({ value, onChange, ...props }) => (
  <div className="flex items-center gap-2">
    <input
      type="color"
      aria-label="Farbe wählen"
      value={/^#[0-9a-fA-F]{6}$/.test(value ?? "") ? value : "#56728b"}
      onChange={onChange}
      className="size-12 shrink-0 cursor-pointer rounded-md border border-neutral-200 bg-white p-1"
    />
    <Input value={value} onChange={onChange} {...props} />
  </div>
)

/**
 * Live-Vorschau: So sehen Button und Fortschrittsanzeige mit den gewählten
 * Farben aus. Dieselbe Logik wie im Patienten-Portal (toTenantBranding).
 */
const BrandingPreview: React.FC<{
  primaryColor?: string
  accentColor?: string
}> = ({ primaryColor, accentColor }) => {
  const primary = safeHexColor(primaryColor) ?? DEFAULT_PRIMARY_COLOR
  const primaryForeground = safeHexColor(primaryColor)
    ? readableForeground(primary)
    : DEFAULT_PRIMARY_FOREGROUND
  const accent = safeHexColor(accentColor) ?? primary
  const accentForeground = readableForeground(accent)

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-6">
      <span className="text-xs font-medium text-neutral-600">Vorschau</span>
      <div className="flex flex-wrap items-center gap-6">
        <span
          className="rounded-full p-4 text-sm font-medium"
          style={{ backgroundColor: primary, color: primaryForeground }}
        >
          Ersten Fall erstellen
        </span>
        <span
          className="rounded-full border p-4 text-sm font-medium"
          style={{ borderColor: primary, color: primary }}
        >
          Weiter
        </span>
        <div className="flex items-center" aria-hidden>
          {[1, 2, 3].map((step) => (
            <div key={step} className="flex items-center">
              <div
                className="flex size-8 items-center justify-center rounded-full border"
                style={{
                  borderColor: accent,
                  ...(step === 1
                    ? { backgroundColor: accent, color: accentForeground }
                    : {}),
                }}
              >
                {step}
              </div>
              {step < 3 && (
                <div
                  className="mx-1 h-px w-6"
                  style={{ backgroundColor: accent }}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

const BrandingForm: React.FC<{
  tenantId: string
  defaultValues: BrandingValues
}> = ({ tenantId, defaultValues }) => {
  const [uploading, setUploading] = useState(false)

  const form = useForm<BrandingValues>({
    resolver: zodResolver(brandingSchema),
    defaultValues,
  })

  const logoUrl = form.watch("logoUrl")

  const onSubmit = async (values: BrandingValues) => {
    const result = await updateBranding(values)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    toast.success("Gespeichert")
  }

  const heroImageUrl = form.watch("heroImageUrl")
  const primaryColor = form.watch("primaryColor")
  const accentColor = form.watch("accentColor")

  /** Lädt ein Bild in den Branding-Ordner der Praxis (siehe storage.rules). */
  const uploadImage = async (
    file: File,
    kind: "logo" | "hero",
    field: "logoUrl" | "heroImageUrl",
  ) => {
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error("Das Bild ist größer als 5 MB")
      return
    }
    setUploading(true)
    try {
      const extension = file.name.split(".").pop()?.toLowerCase() || "png"
      const imageRef = ref(
        storage,
        `tenants/${tenantId}/branding/${kind}.${extension}`,
      )
      await uploadBytes(imageRef, file, { contentType: file.type })
      const url = await getDownloadURL(imageRef)
      form.setValue(field, url, { shouldDirty: true })
      toast.success("Bild hochgeladen — bitte noch speichern")
    } catch (err) {
      console.error(err)
      toast.error("Bild konnte nicht hochgeladen werden")
    } finally {
      setUploading(false)
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex max-w-xl flex-col gap-6"
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem className="flex flex-col gap-2">
              <FormLabel>Praxisname</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormDescription>Intern und in der Verwaltung.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="displayName"
          render={({ field }) => (
            <FormItem className="flex flex-col gap-2">
              <FormLabel>Anzeigename</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormDescription>
                So sehen Patient:innen Ihre Praxis.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormItem className="flex flex-col gap-2">
          <FormLabel>Logo</FormLabel>
          {logoUrl ? (
            <Image
              src={logoUrl}
              alt="Logo der Praxis"
              width={160}
              height={64}
              className="h-16 w-auto self-start object-contain"
              unoptimized
            />
          ) : null}
          <div className="flex items-center gap-3">
            <Input
              type="file"
              accept={ACCEPTED_IMAGES}
              disabled={uploading}
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (file) uploadImage(file, "logo", "logoUrl")
              }}
            />
            {uploading && <Loader2 className="animate-spin" />}
          </div>
          <FormDescription>
            Erscheint im Portal, in E-Mails und auf dem PDF. Für E-Mails und PDF
            bitte PNG oder JPG verwenden — SVG/WebP werden dort durch den
            Anzeigenamen ersetzt. Max. 5 MB.
          </FormDescription>
        </FormItem>

        <FormItem className="flex flex-col gap-2">
          <FormLabel>Titelbild (optional)</FormLabel>
          {heroImageUrl ? (
            <div className="flex items-start gap-3">
              <Image
                src={heroImageUrl}
                alt="Titelbild der Praxis"
                width={320}
                height={120}
                className="h-28 w-auto rounded-lg object-cover"
                unoptimized
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() =>
                  form.setValue("heroImageUrl", "", { shouldDirty: true })
                }
              >
                Entfernen
              </Button>
            </div>
          ) : null}
          <Input
            type="file"
            accept={ACCEPTED_IMAGES}
            disabled={uploading}
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (file) uploadImage(file, "hero", "heroImageUrl")
            }}
          />
          <FormDescription>
            Wird Patient:innen bei der Begrüßung im Dashboard gezeigt, z. B. ein
            Foto Ihres Teams oder Ihrer Praxis. Querformat, max. 5 MB.
          </FormDescription>
        </FormItem>

        <div className="grid gap-6 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="primaryColor"
            render={({ field }) => (
              <FormItem className="flex flex-col gap-2">
                <FormLabel>Primärfarbe</FormLabel>
                <FormControl>
                  <ColorInput {...field} placeholder="#1F2937" />
                </FormControl>
                <FormDescription>Buttons und Links.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="accentColor"
            render={({ field }) => (
              <FormItem className="flex flex-col gap-2">
                <FormLabel>Akzentfarbe</FormLabel>
                <FormControl>
                  <ColorInput {...field} placeholder="#E5B769" />
                </FormControl>
                <FormDescription>
                  Fortschrittsanzeige im Fragebogen. Leer = Primärfarbe.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <BrandingPreview
          primaryColor={primaryColor}
          accentColor={accentColor}
        />

        <div className="grid gap-6 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="contactEmail"
            render={({ field }) => (
              <FormItem className="flex flex-col gap-2">
                <FormLabel>Kontakt-E-Mail</FormLabel>
                <FormControl>
                  <Input {...field} type="email" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="contactPhone"
            render={({ field }) => (
              <FormItem className="flex flex-col gap-2">
                <FormLabel>Telefon (optional)</FormLabel>
                <FormControl>
                  <Input {...field} type="tel" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <Button
          type="submit"
          className="self-start"
          disabled={form.formState.isSubmitting || uploading}
        >
          {form.formState.isSubmitting && <Loader2 className="animate-spin" />}
          Speichern
        </Button>
      </form>
    </Form>
  )
}

export default BrandingForm
