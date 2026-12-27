"use client"

import { useId, useRef, useState, type ReactNode } from "react"
import { CheckCircle2 } from "lucide-react"

import { DitherPanel } from "@/components/site/site-dither"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { getOfferPackageById } from "@/lib/go-local-content"
import { cn } from "@/lib/utils"

const serviceOptions = [
  { id: "go-local", label: "Go Local" },
  { id: "msp", label: "MSP and monitoring" },
  { id: "procurement", label: "Hardware sourcing" },
  { id: "networking", label: "Networking" },
  { id: "security", label: "Security and CCTV" },
  { id: "maas", label: "Private AI" },
  { id: "sysadmin", label: "Server administration" },
  { id: "platforms", label: "Business apps" },
  { id: "creative", label: "Creative and audio" },
] as const

type InquiryFormProps = {
  submitLabel?: string
  className?: string
  topic?: string
  estimate?: string
  selectedPackage?: string
}

type FieldErrors = {
  name?: string
  email?: string
  message?: string
}

export default function InquiryForm({
  submitLabel = "Send inquiry",
  className,
  topic,
  estimate,
  selectedPackage,
}: InquiryFormProps) {
  const formId = useId()
  const goLocal = topic === "go-local"
  const bookedPackage = selectedPackage ? getOfferPackageById(selectedPackage) : undefined
  const nameRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const messageRef = useRef<HTMLTextAreaElement>(null)
  const [name, setName] = useState("")
  const [company, setCompany] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [message, setMessage] = useState(
    goLocal
      ? `I would like to book ${
          bookedPackage ? `the ${bookedPackage.name} package` : "an office audit"
        } for Go Local (From Datacenter Back to Office).${
          bookedPackage
            ? `\n${
                bookedPackage.priceFrom.toLowerCase().includes("illustrative")
                  ? "Starting range"
                  : "Illustrative starting range"
              }: ${bookedPackage.priceFrom}.`
            : ""
        }${estimate ? `\n\nIllustrative calculator estimate: ${estimate}` : ""}`
      : ""
  )
  const [services, setServices] = useState<string[]>(goLocal ? ["go-local"] : [])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">("idle")
  const [errors, setErrors] = useState<FieldErrors>({})

  const toggleService = (serviceId: string) => {
    setServices((current) =>
      current.includes(serviceId)
        ? current.filter((service) => service !== serviceId)
        : [...current, serviceId]
    )
  }

  const validate = (): FieldErrors => {
    const next: FieldErrors = {}
    if (!name.trim()) next.name = "Enter your name."
    if (!email.trim()) next.email = "Enter a work email."
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = "Enter a valid email address."
    if (!message.trim()) next.message = "Add a short brief so we know how to help."
    return next
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validate()
    setErrors(nextErrors)
    if (nextErrors.name) {
      nameRef.current?.focus()
      return
    }
    if (nextErrors.email) {
      emailRef.current?.focus()
      return
    }
    if (nextErrors.message) {
      messageRef.current?.focus()
      return
    }

    setIsSubmitting(true)
    setSubmitStatus("idle")

    const formData = new FormData()
    formData.append("name", name)
    formData.append("company", company)
    formData.append("email", email)
    formData.append("phone", phone)
    formData.append("services", services.join(", "))
    formData.append("message", message)

    try {
      const response = await fetch("https://formspree.io/f/xnnjkdvn", {
        method: "POST",
        body: formData,
        headers: {
          Accept: "application/json",
        },
      })

      if (!response.ok) {
        throw new Error("Failed to submit inquiry")
      }

      setSubmitStatus("success")
      setName("")
      setCompany("")
      setEmail("")
      setPhone("")
      setMessage("")
      setServices([])
      setErrors({})
    } catch {
      setSubmitStatus("error")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (submitStatus === "success") {
    return (
      <DitherPanel pattern="glow" className={cn("surface-card p-8 text-center", className)}>
        <CheckCircle2 className="mx-auto h-14 w-14 text-primary" />
        <div className="mt-5 space-y-3">
          <h3 className="text-2xl font-semibold text-heading">Inquiry received</h3>
          <p className="mx-auto max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            We&apos;ll review your brief, shape the right engagement path, and get back to you with a focused response.
          </p>
        </div>
      </DitherPanel>
    )
  }

  return (
    <DitherPanel pattern="horizon" className={cn("surface-card p-5 md:p-6", className)}>
      <form onSubmit={handleSubmit} noValidate>
        <div className="grid gap-4 md:grid-cols-2">
          <Field
            id={`${formId}-name`}
            label="Name"
            error={errors.name}
            errorId={`${formId}-name-error`}
          >
            <Input
              ref={nameRef}
              id={`${formId}-name`}
              type="text"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? `${formId}-name-error` : undefined}
              required
            />
          </Field>
          <Field id={`${formId}-company`} label="Company or team" optional>
            <Input
              id={`${formId}-company`}
              type="text"
              autoComplete="organization"
              value={company}
              onChange={(event) => setCompany(event.target.value)}
            />
          </Field>
          <Field id={`${formId}-email`} label="Work email" error={errors.email} errorId={`${formId}-email-error`}>
            <Input
              ref={emailRef}
              id={`${formId}-email`}
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? `${formId}-email-error` : undefined}
              required
            />
          </Field>
          <Field id={`${formId}-phone`} label="Phone" optional>
            <Input
              id={`${formId}-phone`}
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
            />
          </Field>
        </div>

        <fieldset className="mt-6">
          <legend className="mb-3 text-sm font-medium text-heading">
            Topics <span className="font-normal text-muted-foreground">(optional)</span>
          </legend>
          <div className="grid grid-cols-2 gap-3">
            {serviceOptions.map((service) => {
              const active = services.includes(service.id)

              return (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => toggleService(service.id)}
                  className={cn(
                    "min-h-11 rounded-full border px-3 py-2.5 text-left text-sm transition-[border-color,background-color] duration-150",
                    active
                      ? "border-[rgba(15,107,102,0.35)] bg-primary/15 text-primary"
                      : "border-border bg-secondary text-heading hover:border-[rgba(15,107,102,0.28)]"
                  )}
                >
                  {service.label}
                </button>
              )
            })}
          </div>
        </fieldset>

        <div className="mt-6">
          <Field id={`${formId}-message`} label="Message" error={errors.message} errorId={`${formId}-message-error`}>
            <Textarea
              ref={messageRef}
              id={`${formId}-message`}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? `${formId}-message-error` : undefined}
              required
            />
          </Field>
        </div>

        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm leading-6 text-muted-foreground">Responses typically land within one business day.</p>
          <Button type="submit" size="lg" disabled={isSubmitting}>
            {isSubmitting ? "Sending..." : submitLabel}
          </Button>
        </div>

        {submitStatus === "error" ? (
          <p className="mt-4 text-sm text-heading" role="alert">
            We couldn&apos;t send the form just now. Please try again or email hello@arwindpianist.com.
          </p>
        ) : null}
      </form>
    </DitherPanel>
  )
}

function Field({
  id,
  label,
  optional = false,
  error,
  errorId,
  children,
}: {
  id: string
  label: string
  optional?: boolean
  error?: string
  errorId?: string
  children: ReactNode
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium text-heading">
        {label}
        {optional ? <span className="ml-1 font-normal text-muted-foreground">(optional)</span> : null}
      </label>
      {children}
      {error ? (
        <p id={errorId} className="text-sm text-heading">
          {error}
        </p>
      ) : null}
    </div>
  )
}
