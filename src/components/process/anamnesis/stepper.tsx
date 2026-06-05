import { cx } from "class-variance-authority"

export const Stepper: React.FC<{
  total: number
  current: number
}> = ({ total, current }) => {
  return (
    <div className="flex w-full">
      {Array.from({ length: total }, (_, i) => {
        const isCurrent = i + 1 === current

        return (
          <div key={i} className={cx("flex items-center", isCurrent && "grow")}>
            <div
              aria-label={`Schritt ${i + 1}`}
              className={cx(
                "size-8 rounded-full border border-neutral-500 flex items-center justify-center",
                isCurrent && "bg-neutral-500 text-white",
              )}
            >
              {i + 1}
            </div>
            {i + 1 < total && (
              <div
                aria-hidden
                className="mx-1 h-px min-w-4 grow bg-neutral-500 md:mx-2 md:min-w-16"
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
