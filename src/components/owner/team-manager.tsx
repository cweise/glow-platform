"use client"

import { useState, useTransition } from "react"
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
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  inviteTeamMember,
  removeTeamMember,
  resendInvitation,
} from "@/actions/tenant-settings"
import {
  InviteMemberValues,
  inviteMemberSchema,
} from "@/lib/schemas/tenant-settings"

export type TeamMember = {
  id: string
  role: "physician" | "assistant"
  title: string
  firstName: string
  lastName: string
  job: string
  email?: string
  /** Passwort noch nicht gesetzt → Einladung steht aus. */
  pending: boolean
  isOwner: boolean
}

const ROLE_LABEL = {
  physician: "Ärztin/Arzt",
  assistant: "Assistenz",
}

const TeamManager: React.FC<{ members: TeamMember[] }> = ({ members }) => {
  const [isPending, startTransition] = useTransition()
  const [showInvite, setShowInvite] = useState(false)

  const form = useForm<InviteMemberValues>({
    resolver: zodResolver(inviteMemberSchema),
    defaultValues: {
      email: "",
      role: "physician",
      title: "",
      firstName: "",
      lastName: "",
      job: "",
    },
  })

  const onInvite = async (values: InviteMemberValues) => {
    const result = await inviteTeamMember(values)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    if (result.warning) {
      toast.warning(result.warning)
    } else {
      toast.success("Einladung verschickt")
    }
    form.reset()
    setShowInvite(false)
  }

  const remove = (member: TeamMember) => {
    startTransition(async () => {
      const result = await removeTeamMember(member.id)
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      toast.success(`${member.firstName} ${member.lastName} entfernt`)
    })
  }

  const resend = (member: TeamMember) => {
    startTransition(async () => {
      const result = await resendInvitation(member.id)
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      toast.success("Einladung erneut verschickt")
    })
  }

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold">Team ({members.length})</h2>
          <Button size="sm" onClick={() => setShowInvite((state) => !state)}>
            {showInvite ? "Abbrechen" : "Mitglied einladen"}
          </Button>
        </div>

        <ul className="flex flex-col gap-3">
          {members.map((member) => (
            <li
              key={member.id}
              className="flex flex-col gap-3 rounded-lg border border-neutral-200 p-4 md:flex-row md:items-center md:justify-between"
            >
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">
                    {member.title} {member.firstName} {member.lastName}
                  </span>
                  <Badge variant="secondary" size="sm">
                    {ROLE_LABEL[member.role]}
                  </Badge>
                  {member.isOwner && (
                    <Badge variant="outline" size="sm">
                      Inhaber:in
                    </Badge>
                  )}
                  {member.pending && (
                    <Badge variant="outline" size="sm">
                      Einladung offen
                    </Badge>
                  )}
                </div>
                <span className="text-sm text-neutral-600">
                  {member.email ?? "—"}
                  {member.job ? ` · ${member.job}` : ""}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {member.pending && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={isPending}
                    onClick={() => resend(member)}
                  >
                    Einladung erneut senden
                  </Button>
                )}
                {!member.isOwner && (
                  <Button
                    size="sm"
                    variant="destructive"
                    disabled={isPending}
                    onClick={() => remove(member)}
                  >
                    Entfernen
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>

        {members.length === 0 && (
          <p className="text-neutral-600">Noch keine Teammitglieder angelegt.</p>
        )}
      </section>

      {showInvite && (
        <section className="flex flex-col gap-4 rounded-lg border border-neutral-200 p-4">
          <h3 className="text-lg font-semibold">Mitglied einladen</h3>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onInvite)}
              className="flex max-w-xl flex-col gap-6"
            >
              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem className="flex flex-col gap-2">
                    <FormLabel>Rolle</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="physician">Ärztin/Arzt</SelectItem>
                        <SelectItem value="assistant">Assistenz</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid gap-6 sm:grid-cols-3">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem className="flex flex-col gap-2">
                      <FormLabel>Titel</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Dr. med." />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="firstName"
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
                  name="lastName"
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
                name="job"
                render={({ field }) => (
                  <FormItem className="flex flex-col gap-2">
                    <FormLabel>Funktion (optional)</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Dermatologie" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem className="flex flex-col gap-2">
                    <FormLabel>E-Mail</FormLabel>
                    <FormControl>
                      <Input {...field} type="email" />
                    </FormControl>
                    <FormDescription>
                      Die Person erhält eine Einladung und vergibt ihr Passwort
                      selbst.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                className="self-start"
                disabled={form.formState.isSubmitting}
              >
                {form.formState.isSubmitting && (
                  <Loader2 className="animate-spin" />
                )}
                Einladen
              </Button>
            </form>
          </Form>
        </section>
      )}
    </div>
  )
}

export default TeamManager
