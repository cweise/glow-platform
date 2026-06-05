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
        <div className="flex flex-col md:grid md:grid-cols-[3fr_2fr] rounded-l-2xl md:gap-4 rounded-br-2xl overflow-y-auto md:overflow-hidden md:max-h-[calc(100dvh-5rem)]">
          {/* Left Column (Content / Answer) */}
          <div className="md:overflow-y-auto p-4 pb-0 md:p-4 md:pe-0 lg:p-8 lg:pe-0">
            <div className="flex flex-col gap-8">
              {/* Generic Header */}
              <div className="flex flex-col gap-6">
                <Skeleton className="h-10 md:h-16 w-3/4" />
                <div className="flex flex-col gap-2">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-24 w-full" />
                </div>
              </div>

              {/* Generic Info Section */}
              <div className="flex flex-col gap-4">
                <Skeleton className="h-5 w-32" />
                <div className="flex gap-4">
                  <Skeleton className="size-14 rounded-full" />
                  <div className="flex flex-col gap-2 justify-center">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column (Patient Data) */}
          <div className="md:overflow-y-auto grow pt-0 md:p-4 md:ps-0 lg:p-8 lg:ps-0 ">
            <div className="bg-neutral-100 p-4 lg:p-6 md:rounded-2xl min-h-full">
              <Skeleton className="h-8 w-48 mb-4 " />

              {/* Metadata Row */}
              <div className="flex justify-between gap-4 flex-wrap mb-3">
                <div className="flex flex-col gap-2 w-24">
                  <Skeleton className="h-3 w-12" />
                  <Skeleton className="h-4 w-24" />
                </div>
                <div className="flex flex-col gap-2 w-24">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-4 w-24" />
                </div>
              </div>

              {/* Details List */}
              <div className="flex flex-col gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex flex-col gap-2">
                    <Skeleton className="h-3 w-32" />
                    <Skeleton className="h-4 w-full" />
                    {i % 2 === 0 && <Skeleton className="h-4 w-3/4" />}
                  </div>
                ))}

                {/* Images */}
                <div className="flex flex-col gap-2 mt-2">
                  <Skeleton className="h-3 w-16" />
                  <div className="flex gap-3 flex-wrap">
                    <Skeleton className="size-24 rounded" />
                    <Skeleton className="size-24 rounded" />
                    <Skeleton className="size-24 rounded" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
