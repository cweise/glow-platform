"use client"

import React, { useEffect, useMemo, useState } from "react"
import {
  ConfirmationResult,
  RecaptchaVerifier,
  signInWithPhoneNumber,
} from "firebase/auth"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Check, ChevronDown, Loader2 } from "lucide-react"
import { FirebaseError } from "firebase/app"
import { toast } from "sonner"
import { cx } from "class-variance-authority"
import { Virtuoso } from "react-virtuoso"
import Image from "next/image"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { auth } from "@/lib/firebase"
import { Button } from "@/components/ui/button"
import { login } from "@/actions/login"
import { allCountries } from "@/lib/locales"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import { selectStyle } from "@/components/ui/select"
import PlatformWordmark from "@/components/platform-wordmark"
import { useOptionalTenantBranding } from "@/components/tenant-branding-provider"

const Login = () => {
  const [step, setStep] = useState(1)
  // Unter /t/{slug}/login: Praxis-Branding. Unter /login (Plattform): Glow.
  const branding = useOptionalTenantBranding()
  const [countryCodeOpen, setCountryCodeOpen] = useState(false)
  const [countryCodeSearch, setCountryCodeSearch] = useState("")
  const [recaptchaVerifier, setRecaptchaVerifier] =
    useState<RecaptchaVerifier>()
  const [confirmationResult, setConfirmationResult] =
    useState<ConfirmationResult>()

  useEffect(() => {
    if (step === 2) {
      auth.languageCode = "de"
      setRecaptchaVerifier(
        new RecaptchaVerifier(auth, "phone-submit-button", {
          size: "invisible",
        }),
      )
    }
  }, [step])

  const phoneFormSchema = z.object({
    countryCode: z.enum(
      [
        allCountries[0].phoneCode,
        ...allCountries.slice(1).map((country) => country.phoneCode),
      ],
      { message: "Landesvorwahl ist erforderlich" },
    ),
    phone: z
      .string()
      .min(1, { message: "Telefonnummer ist erforderlich" })
      .regex(/^\d+$/, { message: "Telefonnummer darf nur Ziffern enthalten" }),
  })

  const phoneForm = useForm<z.infer<typeof phoneFormSchema>>({
    resolver: zodResolver(phoneFormSchema),
    defaultValues: {
      countryCode: "49", // Default to Germany
      phone: "",
    },
  })

  const onPhoneSubmit = async (data: z.infer<typeof phoneFormSchema>) => {
    try {
      const confirmationResult = await signInWithPhoneNumber(
        auth,
        "+" + data.countryCode + data.phone,
        recaptchaVerifier,
      )
      setConfirmationResult(confirmationResult)
      setStep(3)
    } catch (err) {
      const error = err as FirebaseError
      switch (error.code) {
        case "auth/invalid-phone-number":
          return toast.error("Die eingegebene Telefonnummer ist ungültig.")
        case "auth/too-many-requests":
          return toast.error(
            "Zu viele Anfragen. Bitte versuchen Sie es später erneut.",
          )
        default:
          console.error(error)
          return toast.error(
            "Ein Fehler bei der Telefonnummer ist aufgetreten. Bitte versuchen Sie es später erneut.",
          )
      }
    }
  }

  const codeFormSchema = z.object({
    code: z.string().length(6, { message: "Code muss 6 Ziffern lang sein" }),
  })

  const codeForm = useForm<z.infer<typeof codeFormSchema>>({
    resolver: zodResolver(codeFormSchema),
    defaultValues: {
      code: "",
    },
  })

  const onCodeSubmit = async (data: z.infer<typeof codeFormSchema>) => {
    if (!confirmationResult) {
      return toast.error("Bitte geben Sie zuerst Ihre Telefonnummer ein.")
    }
    try {
      const result = await confirmationResult.confirm(data.code)
      const idToken = await result.user.getIdToken()
      const loginResponse = await login(idToken)
      if (!loginResponse.ok) {
        toast.error(
          "Anmeldung fehlgeschlagen. Bitte überprüfen Sie Ihre Anmeldedaten.",
        )
      }
    } catch (err) {
      const error = err as FirebaseError
      switch (error.code) {
        case "auth/invalid-verification-code":
          return toast.error("Der eingegebene Code ist ungültig.")
        case "auth/expired-action-code":
          return toast.error(
            "Der Code ist abgelaufen. Bitte fordern Sie einen neuen an.",
          )
        case "auth/too-many-requests":
          return toast.error(
            "Zu viele Anfragen. Bitte versuchen Sie es später erneut.",
          )
        case "auth/missing-verification-code":
          return toast.error(
            "Bitte geben Sie den Code ein, der Ihnen per SMS gesendet wurde.",
          )
        default:
          console.error(error)
          return toast.error(
            "Ein Fehler beim Code ist aufgetreten. Bitte versuchen Sie es später erneut.",
          )
      }
    }
  }

  const uniqueCountryCodes = useMemo(() => {
    return Array.from(new Set(allCountries.map((country) => country.phoneCode)))
  }, [])
  const filteredCountryCodes = useMemo(() => {
    const numbersOnlyQuery = countryCodeSearch.replace(/\D/g, "")
    return uniqueCountryCodes
      .filter((phoneCode) => phoneCode.startsWith(numbersOnlyQuery))
      .sort((a, b) => a.localeCompare(b))
  }, [countryCodeSearch, uniqueCountryCodes])

  /* 
   Reset the search when the country dropdown is closed or opened.
   Somehow the command input doesn't apply the value from the state when opened.
   So we are resetting the search value when the dropdown is opened or closed.
  */
  useEffect(() => {
    setCountryCodeSearch("")
  }, [countryCodeOpen])

  const countryCodesListHeight = useMemo(() => {
    return Math.min(
      filteredCountryCodes.length * 36, // Hardcoded height of each item. Adjust if this changes
      290, // Max height of the list. Needs to be a bit less than command list height to show the scrollbar
    )
  }, [filteredCountryCodes])

  return (
    <div className="bg-white md:bg-brand text-white h-dvh flex items-center justify-center">
      <div className="absolute hidden md:size-[100vw] xl:size-[70vw] bg-gradient-to-t from-white/10 from-0% to-brand to-50% md:block bottom-0 inset-x-0 mx-auto [clip-path:circle(50%_at_50%_100%)]" />
      <div className="container relative flex items-center justify-center h-dvh md:h-fit">
        <div className="bg-white h-full relative w-full max-w-md px-0 md:px-8 pt-14 sm:pt-6 pb-7 md:pb-6 rounded-none md:rounded-xl xl:rounded-2xl flex flex-col gap-6 items-center md:justify-center text-neutral-500">
          {branding?.logoUrl ? (
            <Image
              src={branding.logoUrl}
              alt={`Logo ${branding.name}`}
              width={200}
              height={64}
              className="h-14 w-auto max-w-50 object-contain"
              unoptimized
              priority
            />
          ) : branding ? (
            <span className="text-2xl font-semibold text-neutral-800">
              {branding.name}
            </span>
          ) : (
            <PlatformWordmark />
          )}
          {step === 1 && (
            <div className="h-full flex flex-col gap-6">
              <div className="w-full flex flex-col items-center justify-center gap-4 text-center flex-grow">
                <h1 className="font-semibold text-9xl">Herzlich Willkommen</h1>
                {branding?.heroImageUrl && (
                  <div className="my-4">
                    <Image
                      src={branding.heroImageUrl}
                      alt={`Team ${branding.name}`}
                      width={400}
                      height={260}
                      className="w-100 rounded-xl object-cover"
                      unoptimized
                    />
                  </div>
                )}
                <p className="font-normal text-sm text-balance leading-normal">
                  Schön, dass Sie da sind.
                  <br />
                  Zur Sicherheit bitten wir Sie, im nächsten Schritt Ihre{" "}
                  <strong>Mobilnummer zu verifizieren.</strong>
                </p>
              </div>
              <Button onClick={() => setStep(2)}>
                Mobilnummer verifizieren
              </Button>
            </div>
          )}
          {step === 2 && (
            <Form {...phoneForm}>
              <form
                onSubmit={phoneForm.handleSubmit(onPhoneSubmit)}
                className="flex flex-col gap-6 h-full"
              >
                <div className="flex flex-col gap-6 grow">
                  <p className="text-center">
                    Um fortfahren zu können, geben Sie Ihre Handynummer ein.
                  </p>
                  <FormField
                    control={phoneForm.control}
                    name="countryCode"
                    render={({ field }) => (
                      <FormItem className="flex flex-col gap-2">
                        <FormLabel>Landesvorwahl</FormLabel>
                        <Popover
                          open={countryCodeOpen}
                          onOpenChange={setCountryCodeOpen}
                        >
                          <PopoverTrigger asChild>
                            <FormControl>
                              <button
                                data-placeholder={
                                  !field.value ? true : undefined
                                }
                                role="combobox"
                                className={cx(
                                  selectStyle,
                                  "w-full",
                                  !field.value && "text-muted-foreground",
                                )}
                              >
                                <span className="text-black">
                                  {field.value ? `+${field.value}` : ""}
                                </span>
                                <ChevronDown />
                              </button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-[var(--radix-popover-trigger-width)]">
                            <Command shouldFilter={false}>
                              <CommandInput
                                value={countryCodeSearch}
                                onValueChange={setCountryCodeSearch}
                                placeholder="Landesvorwahl suchen"
                              />
                              <CommandList className="overflow-hidden">
                                <CommandEmpty>Keine Ergebnisse</CommandEmpty>
                                <CommandGroup>
                                  <Virtuoso
                                    style={{
                                      height: countryCodesListHeight + "px",
                                    }}
                                    data={filteredCountryCodes}
                                    itemContent={(_, countryCode) => (
                                      <CommandItem
                                        value={countryCode}
                                        key={countryCode}
                                        onSelect={(value) => {
                                          setCountryCodeOpen(false)
                                          if (countryCode === field.value)
                                            return

                                          phoneForm.setValue(
                                            "countryCode",
                                            value,
                                          )
                                        }}
                                        className="flex items-center justify-between gap-4"
                                      >
                                        +{countryCode}
                                        <Check
                                          className={cx(
                                            field.value === countryCode
                                              ? "opacity-100"
                                              : "opacity-0",
                                          )}
                                        />
                                      </CommandItem>
                                    )}
                                  />
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={phoneForm.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem className="flex flex-col gap-2">
                        <FormLabel>Telefonnummer</FormLabel>
                        <FormControl>
                          <Input {...field} type="tel" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <Button
                  id="phone-submit-button"
                  type="submit"
                  disabled={phoneForm.formState.isSubmitting}
                >
                  {phoneForm.formState.isSubmitting && (
                    <Loader2 className="animate-spin" />
                  )}
                  Fortfahren
                </Button>
              </form>
            </Form>
          )}
          {step === 3 && (
            <Form {...codeForm}>
              <form
                onSubmit={codeForm.handleSubmit(onCodeSubmit)}
                className="flex flex-col gap-6 h-full"
              >
                <div className="flex flex-col gap-6 grow items-center">
                  <p className="text-center text-balance">
                    Eine SMS mit 6-stelligem Code wurde gesendet an{" "}
                    {"+" +
                      phoneForm.getValues("countryCode") +
                      phoneForm.getValues("phone")}
                  </p>
                  <FormField
                    control={codeForm.control}
                    name="code"
                    render={({ field }) => (
                      <FormItem className="flex flex-col gap-2">
                        <FormLabel>Ihr Code</FormLabel>
                        <FormControl>
                          <InputOTP maxLength={6} {...field}>
                            <InputOTPGroup>
                              <InputOTPSlot index={0} />
                              <InputOTPSlot index={1} />
                              <InputOTPSlot index={2} />
                              <InputOTPSlot index={3} />
                              <InputOTPSlot index={4} />
                              <InputOTPSlot index={5} />
                            </InputOTPGroup>
                          </InputOTP>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <p className="text-center text-balance text-xs">
                    Wenn Sie die SMS nicht erhalten haben, überprüfen Sie bitte
                    Ihre Telefonnummer oder fordern Sie eine neue SMS an.
                  </p>
                </div>
                <Button
                  type="submit"
                  disabled={codeForm.formState.isSubmitting}
                >
                  {codeForm.formState.isSubmitting && (
                    <Loader2 className="animate-spin" />
                  )}
                  Absenden
                </Button>
              </form>
            </Form>
          )}
        </div>
      </div>
    </div>
  )
}

export default Login
