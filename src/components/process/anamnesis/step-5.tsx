import { UseFormReturn } from "react-hook-form"
import { InfoIcon, PlusIcon, XIcon } from "lucide-react"
import imageCompression from "browser-image-compression"
import { useState } from "react"
import Image from "next/image"
import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { AnamnesisValues } from "@/lib/schemas/anamnesis"
import { Badge } from "@/components/ui/badge"
import StepContainer from "../step-container"

const Step5: React.FC<{
  form: UseFormReturn<AnamnesisValues>
  onProcessingChange: (processing: boolean) => void
}> = ({ form, onProcessingChange }) => {
  const [imageUrls, setLocationImageUrls] = useState<string[]>(() =>
    (form.getValues("step5.images") || []).map((file) =>
      URL.createObjectURL(file),
    ),
  )
  const [loading, setLoading] = useState(0)

  return (
    <StepContainer
      title="Bilder"
      description="Laden Sie Bilder hoch, um Ihre Anfrage zu präzisieren."
    >
      {imageUrls.length > 0 || loading > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          <>
            {imageUrls.map((image, index) => (
              <div key={image} className="relative aspect-square group">
                <Image
                  src={image}
                  alt={`Hochgeladenes Bild ${index + 1}`}
                  unoptimized
                  fill
                  className="rounded-md aspect-square object-cover"
                />
                <button
                  type="button"
                  onClick={() => {
                    const currentImages = form.getValues("step5.images") || []
                    const updatedImages = currentImages.filter(
                      (_, i) => i !== index,
                    )
                    const updatedUrls = imageUrls.filter((_, i) => i !== index)

                    form.setValue("step5.images", updatedImages)
                    setLocationImageUrls(updatedUrls)

                    // Clean up the URL to prevent memory leaks
                    URL.revokeObjectURL(image)
                  }}
                  className="absolute -top-3 -right-3 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                >
                  <XIcon className="size-5" />
                  <span className="sr-only">Bild entfernen</span>
                </button>
                {form.formState.errors.step5?.images?.[index]?.message && (
                  <p className="text-sm text-red-500 mt-1">
                    {form.formState.errors.step5.images[index].message}
                  </p>
                )}
              </div>
            ))}
          </>
          {loading > 0 &&
            Array.from({ length: loading }).map((_, index) => (
              <div key={index} className="relative aspect-square">
                <Skeleton className="absolute inset-0 rounded-md bg-neutral-300" />
              </div>
            ))}
        </div>
      ) : (
        <Badge variant="secondary">
          <InfoIcon />
          Bitte laden Sie mindestens ein Foto Ihres Befunds hoch.
        </Badge>
      )}
      <FormField
        control={form.control}
        name="step5.images"
        render={() => (
          <FormItem className="flex flex-col items-start gap-4">
            <FormControl>
              <label
                className="flex cursor-pointer items-center gap-2"
                aria-describedby={undefined}
              >
                <Button asChild variant={"outline"}>
                  <div>
                    <PlusIcon />
                    Bilder hinzufügen
                    <input
                      type="file"
                      hidden
                      multiple
                      onClick={(event) => (event.currentTarget.value = "")} // Prevents adding empty values to values when hitting cancel in the file dialog
                      accept="image/jpeg, image/png"
                      onChange={async (e) => {
                        const files = e.target.files
                        if (!files) return

                        setLoading(files.length)
                        onProcessingChange(true)
                        const compressedBlobs = await Promise.all(
                          Array.from(files).map(async (file) => {
                            const compressedBlob = await imageCompression(
                              file,
                              {
                                maxSizeMB: 1,
                                maxWidthOrHeight: 2000,
                                useWebWorker: true,
                              },
                            )
                            return compressedBlob
                          }),
                        )

                        // Convert Blobs to Files
                        const compressedFiles = compressedBlobs.map(
                          (blob, index) =>
                            new File([blob], files[index].name, {
                              type: blob.type,
                            }),
                        )

                        // Get existing images and append new ones
                        const existingImages =
                          form.getValues("step5.images") || []
                        const updatedImages = [
                          ...existingImages,
                          ...compressedFiles,
                        ]
                        form.setValue("step5.images", updatedImages)

                        // Create URLs for new images and append to existing URLs
                        const newImageUrls = Array.from(files).map((file) =>
                          URL.createObjectURL(file),
                        )
                        setLocationImageUrls((prev) => [
                          ...prev,
                          ...newImageUrls,
                        ])
                        setLoading(0)
                        onProcessingChange(false)
                      }}
                    />
                  </div>
                </Button>
              </label>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </StepContainer>
  )
}

export default Step5
