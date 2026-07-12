"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Mail, MapPin, Phone, Send } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { fa } from "@/lib/i18n/fa"
import { contactSchema, type ContactValues } from "@/lib/validations/contact"

export function ContactForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      message: "",
    },
  })

  const onSubmit = handleSubmit((values) => {
    const subject = encodeURIComponent(`جابینو — پیام از ${values.name}`)
    const body = encodeURIComponent(
      `نام: ${values.name}\nایمیل: ${values.email}\n\n${values.message}`
    )
    window.location.href = `mailto:support@jobino.ir?subject=${subject}&body=${body}`
  })

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <form className="surface-card space-y-4 p-6" noValidate onSubmit={onSubmit}>
        <div className="space-y-2">
          <Label htmlFor="contact-name">{fa.contact.name}</Label>
          <Input
            aria-describedby={errors.name ? "contact-name-error" : undefined}
            aria-invalid={Boolean(errors.name)}
            id="contact-name"
            {...register("name")}
          />
          {errors.name ? (
            <p className="text-sm text-destructive" id="contact-name-error">
              {errors.name.message}
            </p>
          ) : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-email">{fa.contact.email}</Label>
          <Input
            aria-describedby={errors.email ? "contact-email-error" : undefined}
            aria-invalid={Boolean(errors.email)}
            dir="ltr"
            id="contact-email"
            type="email"
            {...register("email")}
          />
          {errors.email ? (
            <p className="text-sm text-destructive" id="contact-email-error">
              {errors.email.message}
            </p>
          ) : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-message">{fa.contact.message}</Label>
          <textarea
            aria-describedby={errors.message ? "contact-message-error" : undefined}
            aria-invalid={Boolean(errors.message)}
            className="flex min-h-32 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
            id="contact-message"
            {...register("message")}
          />
          {errors.message ? (
            <p className="text-sm text-destructive" id="contact-message-error">
              {errors.message.message}
            </p>
          ) : null}
        </div>
        <p className="text-xs text-muted-foreground">{fa.contact.mailtoHint}</p>
        <Button type="submit">
          <Send aria-hidden="true" className="size-4" />
          {fa.contact.submit}
        </Button>
      </form>

      <section className="surface-card space-y-5 p-6">
        <h2 className="text-lg font-semibold text-primary">{fa.contact.officeTitle}</h2>
        <ul className="space-y-4 text-sm text-muted-foreground">
          <li className="flex items-start gap-3">
            <Mail aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
            <a className="transition-colors hover:text-primary" href="mailto:support@jobino.ir">
              support@jobino.ir
            </a>
          </li>
          <li className="flex items-start gap-3">
            <Phone aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
            <span dir="ltr">+98 21 0000 0000</span>
          </li>
          <li className="flex items-start gap-3">
            <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>{fa.footer.address}</span>
          </li>
        </ul>
      </section>
    </div>
  )
}
