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
  BrandingValues,
  brandingSchema,
} from "@/lib/schemas/tenant-settings"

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

  const uploadLogo = async (file: File) => {
    setUploading(true)
    try {
      const extension = file.name.split(".").pop()?.toLowerCase() || "png"
      const logoRef = ref(
        storage,
        `tenants/${tenantId}/branding/logo.${extension}`,
      )
      await uploadBytes(logoRef, file)
      const url = await getDownloadURL(logoRef)
      form.setValue("logoUrl", url, { shouldDirty: true })
      toast.success("Logo hochgeladen — bitte noch speichern")
    } catch (err) {
      console.error(err)
      toast.error("Logo konnte nicht hochgeladen werden")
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
              className="h-16 w-auto object-contain"
              unoptimized
            />
          ) : null}
          <div className="flex items-center gap-3">
            <Input
              type="file"
              accept="image/png,image/jpeg,image/svg+xml,image/webp"
              disabled={uploading}
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (file) uploadLogo(file)
              }}
            />
            {uploading && <Loader2 className="animate-spin" />}
          </div>
          <FormDescription>PNG, JPG, SVG oder WebP.</FormDescription>
        </FormItem>

        <div className="grid gap-6 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="primaryColor"
            render={({ field }) => (
              <FormItem className="flex flex-col gap-2">
                <FormLabel>Primärfarbe</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="#1F2937" />
                </FormControl>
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
                  <Input {...field} placeholder="#E5B769" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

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
