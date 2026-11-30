"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
  UserRound,
  Wrench,
} from "lucide-react"
import { toast } from "sonner"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { createBookingRequest } from "@/lib/actions/Booking"
import { cn } from "@/lib/utils"

type RepairRequestFormProps = {
  serviceId: string
  serviceTitle: string
  customerName: string
  customerEmail: string
  defaultPhone?: string
}

function getLocalDateInputValue(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")

  return `${year}-${month}-${day}`
}

export function RepairRequestForm({
  serviceId,
  serviceTitle,
  customerName,
  customerEmail,
  defaultPhone = "",
}: RepairRequestFormProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  const [phone, setPhone] = useState(defaultPhone)
  const [address, setAddress] = useState("")
  const [preferredDate, setPreferredDate] = useState("")
  const [problemDescription, setProblemDescription] = useState("")

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState("")
  const [success, setSuccess] = useState(false)

  const minDate = getLocalDateInputValue()

  function clearError(field: string) {
    setErrors((current) => {
      if (!current[field]) {
        return current
      }

      const next = { ...current }
      delete next[field]

      return next
    })
  }

  function validate() {
    const nextErrors: Record<string, string> = {}
    const trimmedPhone = phone.trim()
    const phoneDigits = trimmedPhone.replace(/\D/g, "")

    if (
      !/^[+\d][\d\s().-]{5,19}$/.test(trimmedPhone) ||
      phoneDigits.length < 7 ||
      phoneDigits.length > 15
    ) {
      nextErrors.phone = "Enter a valid phone number."
    }

    if (address.trim().length < 5) {
      nextErrors.address = "Enter the full address for the visit."
    }

    if (!preferredDate) {
      nextErrors.preferredDate = "Choose a preferred date."
    } else if (preferredDate < minDate) {
      nextErrors.preferredDate = "Choose today or a future date."
    }

    if (problemDescription.trim().length < 20) {
      nextErrors.problemDescription =
        "Describe the problem in at least 20 characters."
    }

    setErrors(nextErrors)

    return Object.keys(nextErrors).length === 0
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)

    if (!nextOpen) {
      setErrors({})
      setFormError("")

      if (success) {
        setSuccess(false)
        setAddress("")
        setPreferredDate("")
        setProblemDescription("")
      }
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError("")

    if (!validate()) {
      return
    }

    startTransition(async () => {
      try {
        const result = await createBookingRequest({
          serviceId,
          phone: phone.trim(),
          address: address.trim(),
          preferredDate,
          problemDescription: problemDescription.trim(),
        })

        if (!result.success) {
          setFormError(result.message)
          toast.error(result.message)
          return
        }

        setSuccess(true)
        toast.success("Repair request sent", {
          description:
            "The technician will review your request and confirm the visit.",
          action: {
            label: "My bookings",
            onClick: () => router.push("/dashboard/customer/bookings"),
          },
        })
      } catch (error) {
        console.error("Unable to send repair request", error)

        const message = "Could not send your request. Please try again."
        setFormError(message)
        toast.error(message)
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button className="h-11 w-full rounded-xl bg-[linear-gradient(135deg,#2f6df6_0%,#1e56e0_56%,#173fb8_100%)] px-5 text-[12.5px] font-semibold text-white shadow-[0_14px_28px_-14px_rgba(37,99,235,0.9)] transition-all hover:brightness-110 focus-visible:ring-3 focus-visible:ring-primary/35" />
        }
      >
        <Wrench className="size-4" />
        Request repair
      </DialogTrigger>

      <DialogContent className="max-h-[92vh] overflow-y-auto p-0 sm:max-w-lg">
        {success ? (
          <div className="p-6">
            <DialogHeader className="items-center text-center">
              <span className="grid size-14 place-items-center rounded-full bg-emerald-500/10 text-emerald-600 ring-1 ring-emerald-500/20 dark:text-emerald-400">
                <CheckCircle2 className="size-7" />
              </span>
              <DialogTitle className="mt-1 text-xl">Request sent</DialogTitle>
              <DialogDescription className="text-[12px] leading-relaxed">
                Your request for{" "}
                <span className="font-semibold text-foreground">
                  {serviceTitle}
                </span>{" "}
                is with the technician. You can follow its status from My
                Bookings.
              </DialogDescription>
            </DialogHeader>

            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                className="h-10 rounded-xl px-4 text-[12px] font-semibold"
              >
                Close
              </Button>
              <Link
                href="/dashboard/customer/bookings"
                className={cn(
                  buttonVariants(),
                  "h-10 rounded-xl px-4 text-[12px] font-semibold"
                )}
              >
                Go to My Bookings
                <ArrowRight className="size-4" />
              </Link>
            </div>

            <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[10.5px] text-muted-foreground">
              <ShieldCheck className="size-3.5 text-emerald-500" />
              No payment is taken until the work is completed.
            </p>
          </div>
        ) : (
          <>
            <DialogHeader className="border-b border-border/70 p-5 pr-12">
              <DialogTitle className="text-[16px]">
                Request this repair
              </DialogTitle>
              <DialogDescription className="text-[11.5px] leading-relaxed">
                Tell the technician what you need for{" "}
                <span className="font-semibold text-foreground">
                  {serviceTitle}
                </span>
                . They will review the request and confirm the final price
                before any work starts.
              </DialogDescription>
            </DialogHeader>

            <form
              onSubmit={handleSubmit}
              noValidate
              aria-busy={isPending}
              className="space-y-4 p-5"
            >
              {formError ? (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/[0.06] px-3.5 py-2.5 text-[11.5px] leading-relaxed text-destructive"
                >
                  <CircleAlert className="mt-0.5 size-3.5 shrink-0" />
                  <p>{formError}</p>
                </div>
              ) : null}

              <div className="grid gap-4 sm:grid-cols-2">
                <Field className="gap-1.5">
                  <FieldLabel
                    htmlFor="request-name"
                    className="text-[12px] font-semibold"
                  >
                    Name
                  </FieldLabel>
                  <div className="relative">
                    <UserRound className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground/70" />
                    <Input
                      id="request-name"
                      type="text"
                      value={customerName}
                      readOnly
                      aria-readonly="true"
                      className="h-10 rounded-xl bg-muted/40 pl-9"
                    />
                  </div>
                  <FieldDescription className="text-[10px]">
                    From your account.
                  </FieldDescription>
                </Field>

                <Field className="gap-1.5">
                  <FieldLabel
                    htmlFor="request-email"
                    className="text-[12px] font-semibold"
                  >
                    Email
                  </FieldLabel>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground/70" />
                    <Input
                      id="request-email"
                      type="email"
                      value={customerEmail}
                      readOnly
                      aria-readonly="true"
                      className="h-10 rounded-xl bg-muted/40 pl-9"
                    />
                  </div>
                  <FieldDescription className="text-[10px]">
                    From your account.
                  </FieldDescription>
                </Field>
              </div>

              <Field
                className="gap-1.5"
                data-invalid={Boolean(errors.phone)}
              >
                <FieldLabel
                  htmlFor="request-phone"
                  className="text-[12px] font-semibold"
                >
                  Phone <span className="text-destructive">*</span>
                </FieldLabel>
                <div className="relative">
                  <Phone className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground/70" />
                  <Input
                    id="request-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(event) => {
                      setPhone(event.target.value)
                      clearError("phone")
                    }}
                    disabled={isPending}
                    aria-invalid={Boolean(errors.phone)}
                    placeholder="+880 1700 000000"
                    className="h-10 rounded-xl pl-9"
                  />
                </div>
                {errors.phone ? (
                  <p className="text-[10.5px] font-medium text-destructive">
                    {errors.phone}
                  </p>
                ) : (
                  <FieldDescription className="text-[10px]">
                    Include the country code if you are outside the area.
                  </FieldDescription>
                )}
              </Field>

              <Field
                className="gap-1.5"
                data-invalid={Boolean(errors.address)}
              >
                <FieldLabel
                  htmlFor="request-address"
                  className="text-[12px] font-semibold"
                >
                  Address <span className="text-destructive">*</span>
                </FieldLabel>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground/70" />
                  <Input
                    id="request-address"
                    type="text"
                    autoComplete="street-address"
                    value={address}
                    onChange={(event) => {
                      setAddress(event.target.value)
                      clearError("address")
                    }}
                    maxLength={200}
                    disabled={isPending}
                    aria-invalid={Boolean(errors.address)}
                    placeholder="House, road, area, city"
                    className="h-10 rounded-xl pl-9"
                  />
                </div>
                {errors.address ? (
                  <p className="text-[10.5px] font-medium text-destructive">
                    {errors.address}
                  </p>
                ) : (
                  <FieldDescription className="text-[10px]">
                    Where should the technician meet you?
                  </FieldDescription>
                )}
              </Field>

              <Field
                className="gap-1.5"
                data-invalid={Boolean(errors.preferredDate)}
              >
                <FieldLabel
                  htmlFor="request-date"
                  className="text-[12px] font-semibold"
                >
                  Preferred date <span className="text-destructive">*</span>
                </FieldLabel>
                <div className="relative">
                  <CalendarDays className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground/70" />
                  <Input
                    id="request-date"
                    type="date"
                    min={minDate}
                    value={preferredDate}
                    onChange={(event) => {
                      setPreferredDate(event.target.value)
                      clearError("preferredDate")
                    }}
                    disabled={isPending}
                    aria-invalid={Boolean(errors.preferredDate)}
                    className="h-10 rounded-xl pl-9"
                  />
                </div>
                {errors.preferredDate ? (
                  <p className="text-[10.5px] font-medium text-destructive">
                    {errors.preferredDate}
                  </p>
                ) : (
                  <FieldDescription className="text-[10px]">
                    Today or any future date.
                  </FieldDescription>
                )}
              </Field>

              <Field
                className="gap-1.5"
                data-invalid={Boolean(errors.problemDescription)}
              >
                <FieldLabel
                  htmlFor="request-description"
                  className="text-[12px] font-semibold"
                >
                  Problem description{" "}
                  <span className="text-destructive">*</span>
                </FieldLabel>
                <Textarea
                  id="request-description"
                  value={problemDescription}
                  onChange={(event) => {
                    setProblemDescription(event.target.value)
                    clearError("problemDescription")
                  }}
                  rows={5}
                  maxLength={1000}
                  disabled={isPending}
                  aria-invalid={Boolean(errors.problemDescription)}
                  placeholder="What is broken? When did it start? Is there anything the technician should bring or know before arriving?"
                  className="min-h-28 rounded-xl"
                />
                {errors.problemDescription ? (
                  <p className="text-[10.5px] font-medium text-destructive">
                    {errors.problemDescription}
                  </p>
                ) : (
                  <FieldDescription className="flex items-center justify-between gap-3 text-[10px]">
                    <span>At least 20 characters.</span>
                    <span
                      className={cn(
                        problemDescription.trim().length >= 20 &&
                          "font-semibold text-emerald-600 dark:text-emerald-400"
                      )}
                    >
                      {problemDescription.trim().length}/1000
                    </span>
                  </FieldDescription>
                )}
              </Field>

              <div className="flex items-start gap-2 rounded-xl border border-primary/15 bg-primary/[0.04] p-3 text-[10.5px] leading-relaxed text-muted-foreground">
                <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-primary" />
                <p>
                  This request is free. The technician will confirm the final
                  price with you before starting any work.
                </p>
              </div>

              <div className="flex flex-col-reverse gap-2 border-t border-border/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                  <ShieldCheck className="size-3.5 text-emerald-500" />
                  No payment is taken now.
                </p>

                <div className="flex flex-col-reverse gap-2 sm:flex-row">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setOpen(false)}
                    disabled={isPending}
                    className="h-9 rounded-xl px-4 text-[12px] font-semibold"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={isPending}
                    className="h-9 rounded-xl bg-[linear-gradient(135deg,#2f6df6_0%,#1e56e0_56%,#173fb8_100%)] px-4 text-[12px] font-semibold text-white shadow-[0_12px_24px_-14px_rgba(37,99,235,0.9)] transition-all hover:brightness-110 focus-visible:ring-3 focus-visible:ring-primary/35 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isPending ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Send className="size-4" />
                    )}
                    {isPending ? "Sending…" : "Send request"}
                  </Button>
                </div>
              </div>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
