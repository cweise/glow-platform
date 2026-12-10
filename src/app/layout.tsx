import { Plus_Jakarta_Sans } from "next/font/google"
import { GoogleAnalytics } from "@next/third-parties/google"
import { Toaster } from "@/components/ui/sonner"
import "./globals.css"
import { Providers } from "@/lib/react-query"
import type { Metadata } from "next"

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  weight: ["400", "500", "600"],
  subsets: ["latin-ext"],
})

export const metadata: Metadata = {
  title: { template: "%s - Glow", default: "Glow" },
  description: "Online-Erstberatung in der ästhetischen Medizin",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="de">
      <Providers>
        <body className={`${plusJakartaSans.className} antialiased`}>
          {children}
          <Toaster />
          <GoogleAnalytics gaId="G-BJLPBD11LN" />
        </body>
      </Providers>
    </html>
  )
}
