"use client"

import { useState } from "react"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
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
import { registerTenant } from "@/actions/register-tenant"
import {
  RegisterTenantValues,
  registerTenantSchema,
  suggestSlug,
} from "@/lib/schemas/register-tenant"
import { PLATFORM_ROUTES } from "@/lib/constants"

const RegistrationForm = () => {
  const [submitted, setSubmitted] = useState(false)
  // Solange der Slug nicht von Hand angefasst wurde, folgt er dem Praxisnamen.
  const [slugTouched, setSlugTouched] = useState(false)

  const form = useForm<RegisterTenantValues>({
    resolver: zodResolver(registerTenantSchema),
    defaultValues: {
      practiceName: "",
      slug: "",
      ownerFirstName: "",
      ownerLastName: "",
      email: "",
      password: "",
      phone: "",
    },
  })

  const onSubmit = async (values: RegisterTenantValues) => {
    const result = await registerTenant(values)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="flex max-w-prose flex-col items-start gap-4">
        <h1 className="text-3xl font-semibold">Antrag eingegangen</h1>
        <p className="text-muted-foreground">
          Vielen Dank. Wir prüfen Ihre Praxis und schalten sie anschließend
          frei. Sie können sich ab sofort anmelden und dort den Status Ihres
          Antrags einsehen.
        </p>
        <Button asChild>
          <Link href={PLATFORM_ROUTES.PHYSICIAN_LOGIN}>Zur Anmeldung</Link>
        </Button>
      </div>
    )
  }

  const slug = form.watch("slug")

  return (
    <div className="flex w-full max-w-xl flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold">Praxis registrieren</h1>
        <p className="text-muted-foreground">
          Legen Sie Ihre Praxis an. Nach einer kurzen Prüfung durch uns wird sie
          freigeschaltet und ist für Patient:innen erreichbar.
        </p>
      </div>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col gap-6"
        >
          <FormField
            control={form.control}
            name="practiceName"
            render={({ field }) => (
              <FormItem className="flex flex-col gap-2">
                <FormLabel>Praxisname</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    onChange={(event) => {
                      field.onChange(event)
                      if (!slugTouched) {
                        form.setValue("slug", suggestSlug(event.target.value), {
                          shouldValidate: form.formState.isSubmitted,
                        })
                      }
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="slug"
            render={({ field }) => (
              <FormItem className="flex flex-col gap-2">
                <FormLabel>Wunsch-Adresse</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    onChange={(event) => {
                      setSlugTouched(true)
                      field.onChange(event.target.value.toLowerCase())
                    }}
                  />
                </FormControl>
                <FormDescription>
                  Ihre Praxis ist später erreichbar unter{" "}
                  <code>/t/{slug || "ihre-praxis"}</code>
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid gap-6 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="ownerFirstName"
              render={({ field }) => (
                <FormItem className="flex flex-col gap-2">
                  <FormLabel>Vorname</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="ownerLastName"
              render={({ field }) => (
                <FormItem className="flex flex-col gap-2">
                  <FormLabel>Nachname</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem className="flex flex-col gap-2">
                <FormLabel>E-Mail</FormLabel>
                <FormControl>
                  <Input {...field} type="email" autoComplete="email" />
                </FormControl>
                <FormDescription>
                  Damit melden Sie sich später als Inhaber:in an.
                </FormDescription>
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
                  <Input
                    {...field}
                    type="password"
                    autoComplete="new-password"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="phone"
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

          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting && <Loader2 className="animate-spin" />}
            Praxis registrieren
          </Button>
        </form>
      </Form>
    </div>
  )
}

export default RegistrationForm
