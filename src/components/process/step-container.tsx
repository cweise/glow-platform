import { cx } from "class-variance-authority"
import React from "react"

const StepContainer: React.FC<{
  title: string
  description: string
  children: React.ReactNode
  className?: string
}> = ({ title, description, children, className }) => {
  return (
    <section className={cx("space-y-6", className)}>
      <h1>{title}</h1>
      <p className="pb-4 text-2xl font-semibold">{description}</p>
      {children}
    </section>
  )
}

export default StepContainer
