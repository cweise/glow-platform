"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { signInWithEmailAndPassword } from "firebase/auth"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { FirebaseError } from "firebase-admin"
import Image from "next/image"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { auth } from "@/lib/firebase"
import { login } from "@/actions/login"
import Logo from "@/assets/logo.svg"

const Login = () => {
  const formSchema = z.object({
    email: z
      .string({ message: "E-Mail-Adresse ist erforderlich" })
      .email("Ungültige E-Mail-Adresse"),
    password: z
      .string({ message: "Passwort ist erforderlich" })
      .min(6, "Das Passwort muss mindestens 6 Zeichen lang sein"),
  })

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  })

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    try {
      const user = await signInWithEmailAndPassword(
        auth,
        data.email,
        data.password,
      )

      const idToken = await user.user.getIdToken()
      const loginResponse = await login(idToken)

      if (!loginResponse.ok) {
        toast.error(
          "Anmeldung fehlgeschlagen. Bitte überprüfen Sie Ihre Anmeldedaten.",
        )
      }
    } catch (err) {
      const error = err as FirebaseError
      switch (error.code) {
        case "auth/user-not-found":
          return toast.error(
            "Benutzer nicht gefunden. Bitte überprüfen Sie Ihre E-Mail.",
          )
        case "auth/wrong-password":
          return toast.error(
            "Falsches Passwort. Bitte versuchen Sie es erneut.",
          )
        case "auth/invalid-email":
          return toast.error(
            "Ungültige E-Mail-Adresse. Bitte überprüfen Sie Ihre Eingabe.",
          )
        case "auth/too-many-requests":
          return toast.error(
            "Zu viele Anfragen. Bitte versuchen Sie es später erneut.",
          )
        case "auth/network-request-failed":
          return toast.error(
            "Netzwerkfehler. Bitte überprüfen Sie Ihre Internetverbindung.",
          )
        default:
          console.error(error)
          return toast.error(
            "Anmeldung fehlgeschlagen. Bitte versuchen Sie es später erneut.",
          )
      }
    }
  }

  return (
    <div className="bg-white md:bg-neutral-500 text-white h-dvh flex items-center justify-center">
      <div className="absolute hidden md:size-[100vw] xl:size-[70vw] bg-gradient-to-t from-white/10 from-0% to-neutral-500 to-50% md:block bottom-0 inset-x-0 mx-auto [clip-path:circle(50%_at_50%_100%)]" />
      <div className="container relative flex items-center justify-center h-dvh md:h-fit">
        <div className="bg-white h-full relative w-full max-w-md px-0 md:px-8 pt-14 sm:pt-6 pb-7 md:pb-6 rounded-none md:rounded-xl xl:rounded-2xl flex flex-col gap-6 items-center md:justify-center text-neutral-500">
          <div className="w-full flex flex-col items-center justify-center gap-4 text-center">
            <Image src={Logo} alt="Logo" className="w-40 md:w-50" unoptimized />
            <h1 className="font-semibold text-9xl">Willkommen</h1>
            <p className="font-normal text-sm px-8">
              Bitte geben Sie Ihre Daten ein, um auf Ihr Konto zuzugreifen
            </p>
          </div>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="w-full flex flex-col gap-6 justify-between h-full"
            >
              <div className="w-full flex flex-col gap-6">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem className="flex flex-col gap-2">
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem className="flex flex-col gap-2">
                      <FormLabel>Passwort</FormLabel>
                      <FormControl>
                        <Input {...field} type="password" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting && (
                  <Loader2 className="animate-spin" />
                )}
                Fortfahren
              </Button>
            </form>
          </Form>
        </div>
      </div>
    </div>
  )
}

export default Login
