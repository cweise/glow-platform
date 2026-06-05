"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, ToasterProps } from "sonner"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      richColors
      duration={6000}
      toastOptions={{
        classNames: {
          title: "text-md font-bold",
          description: "text-base",
          icon: "w-8! h-full! [&>svg]:size-full",
        },
      }}
      style={
        {
          "--width": "500px",
          "--info-text": "var(--color-neutral-600)",
          "--success-text": "var(--color-green-700)",
          "--error-text": "var(--color-red-700)",
          "--warning-text": "var(--color-yellow-700)",
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
