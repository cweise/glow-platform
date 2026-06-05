"use client"

import { useRouter } from "next/navigation"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"

export function LoadingDialog({ onClose }: { onClose?: () => void }) {
  const router = useRouter()

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      if (onClose) {
        onClose()
      } else {
        router.back()
      }
    }
  }

  return (
    <Dialog open={true} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={true}
        aria-describedby={undefined}
        className="p-0 w-full max-w-screen sm:max-w-screen md:max-w-[calc(100%-2rem)] max-h-[calc(100dvh-3.5rem)] md:max-h-[calc(100dvh-5rem)] xl:max-w-[calc(var(--breakpoint-xl)-2rem)] h-full md:h-auto overflow-visible translate-y-[calc(-50%+0.5rem)] md:translate-y-[calc(-50%+1.5rem)] my-6 md:my-0 mx-auto"
      >
        <DialogTitle className="sr-only">Laden...</DialogTitle>
        <div className="flex flex-col md:grid md:grid-cols-2 rounded-l-2xl rounded-br-2xl overflow-y-auto md:overflow-hidden md:max-h-[calc(100dvh-5rem)] h-full">
          {/* Left Column (Patient Data) */}
          <div className="px-4 sm:px-5 md:px-6 lg:px-7 xl:px-8 pt-5 md:pt-6 xl:pt-7 pb-8 md:pb-7 md:overflow-y-auto w-full">
            <div className="flex flex-col gap-11 md:gap-11 xl:gap-10">
              {/* Header + Status */}
              <div className="flex items-center gap-4 justify-between w-full">
                <Skeleton className="h-8 w-48" />
                <div className="flex items-center gap-2.5">
                  <Skeleton className="h-3 w-3 rounded-full" />
                  <Skeleton className="h-4 w-20" />
                </div>
              </div>

              {/* 3 items row */}
              <div className="flex justify-between gap-6 flex-wrap w-full">
                <div className="flex flex-col gap-2 w-24">
                  <Skeleton className="h-4 w-12" />
                  <Skeleton className="h-4 w-20" />
                </div>
                <div className="flex flex-col gap-2 w-24">
                  <Skeleton className="h-4 w-12" />
                  <Skeleton className="h-4 w-20" />
                </div>
                <div className="flex flex-col gap-2 w-24">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-20" />
                </div>
              </div>
            </div>

            <hr className="mt-2 md:mt-3 mb-6 md:mb-5 lg:mb-4 xl:mb-3.5" />

            <div className="flex flex-col gap-4 md:gap-5 xl:gap-6 w-full">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex flex-col gap-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-4 w-full" />
                  {i === 1 && <Skeleton className="h-4 w-3/4" />}
                </div>
              ))}

              {/* Images */}
              <div className="flex flex-col gap-2 mt-2">
                <Skeleton className="h-4 w-16" />
                <div className="flex gap-3 flex-wrap">
                  <Skeleton className="size-24 rounded" />
                  <Skeleton className="size-24 rounded" />
                  <Skeleton className="size-24 rounded" />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column (Message Form) */}
          <div className="grow bg-neutral-50 px-4 sm:px-5 md:px-6 lg:px-7 xl:px-8 pt-5 md:pt-6 xl:pt-7 pb-8 md:pb-7 flex flex-col gap-8 md:overflow-y-auto w-full h-full">
            <Skeleton className="h-8 w-32" />

            <div className="flex flex-col gap-6 w-full">
              {/* Title Field */}
              <div className="flex flex-col gap-3">
                <Skeleton className="h-5 w-10" />
                <Skeleton className="h-10 w-full rounded-md" />
              </div>

              {/* Textarea Field */}
              <div className="flex flex-col gap-3">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-40 w-full rounded-md" />
              </div>

              {/* Submit Button */}
              <Skeleton className="h-10 w-24 rounded-md mt-2" />
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
