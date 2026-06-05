import { notFound } from "next/navigation"
import Process from "@/components/process"
import { verifySession } from "@/lib/session"

export const metadata = {
  title: "Anamnese - Glow Advice",
  description: "Anamneseformular für Patienten",
}

export default async function Home() {
  const session = await verifySession()
  if (!session) notFound()

  return <Process session={session} />
}
