"use client"

import { useMemo, useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { format, parseISO } from "date-fns"
import {
  ArrowRight,
  BadgeCheck,
  Ban,
  CalendarCheck2,
  CalendarDays,
  CalendarX2,
  CheckCircle2,
  Clock3,
  CreditCard,
  Loader2,
  ReceiptText,
  UserRound,
  Wrench,
  XCircle,
} from "lucide-react"
import { toast } from "sonner"

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  cancelBookingRequest,
  createBookingCheckout,
} from "@/lib/actions/CustomerBooking"
import type {
  BookingRecord,
  BookingStatus,
  PaymentStatus,
} from "@/lib/dashboard-types"
import { formatPrice } from "@/lib/format"
import { cn } from "@/lib/utils"

const STATUS_META: Record<
  BookingStatus,
  { label: string; Icon: typeof Clock3; className: string }
> = {
  requested: {
    label: "Requested",
    Icon: Clock3,
    className:
      "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  accepted: {
    label: "Accepted",
    Icon: CalendarCheck2,
    className: "border-sky-500/25 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  },
  "in-progress": {
    label: "In Progress",
    Icon: Wrench,
    className:
      "border-violet-500/25 bg-violet-500/10 text-violet-700 dark:text-violet-300",
  },
  completed: {
    label: "Completed",
    Icon: CheckCircle2,
    className:
      "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  rejected: {
    label: "Rejected",
    Icon: XCircle,
    className:
      "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300",
  },
  cancelled: {
    label: "Cancelled",
    Icon: Ban,
    className:
      "border-slate-500/25 bg-slate-500/10 text-slate-600 dark:text-slate-300",
  },
}

const PAYMENT_META: Record<
  PaymentStatus,
  { label: string; Icon: typeof CreditCard; className: string }
> = {
  paid: {
    label: "Paid",
    Icon: BadgeCheck,
    className:
      "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  unpaid: {
    label: "Unpaid",
    Icon: CreditCard,
    className:
      "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
}

const STAT_TONES = {
  primary: "bg-primary/10 text-primary ring-primary/10",
  emerald:
    "bg-emerald-500/10 text-emerald-600 ring-emerald-500/15 dark:text-emerald-400",
  amber: "bg-amber-500/10 text-amber-600 ring-amber-500/15 dark:text-amber-400",
  slate: "bg-slate-500/10 text-slate-600 ring-slate-500/15 dark:text-slate-300",
} as const

const ACTIVE_STATUSES: BookingStatus[] = [
  "requested",
  "accepted",
  "in-progress",
]

function StatusBadge({ status }: { status: BookingStatus }) {
  const meta = STATUS_META[status] ?? STATUS_META.requested
  const Icon = meta.Icon

  return (
    <Badge
      variant="outline"
      className={cn(
        "h-6 gap-1.5 rounded-full px-2.5 text-[9.5px] font-bold tracking-[0.06em] uppercase",
        meta.className
      )}
    >
      <Icon className="size-3" />
      {meta.label}
    </Badge>
  )
}

function PaymentBadge({ status }: { status: PaymentStatus }) {
  const meta = PAYMENT_META[status] ?? PAYMENT_META.unpaid
  const Icon = meta.Icon

  return (
    <Badge
      variant="outline"
      className={cn(
        "h-6 gap-1.5 rounded-full px-2.5 text-[9.5px] font-bold tracking-[0.06em] uppercase",
        meta.className
      )}
    >
      <Icon className="size-3" />
      {meta.label}
    </Badge>
  )
}

function BookingThumb({
  title,
  image,
  className,
}: {
  title: string
  image: string
  className?: string
}) {
  return (
    <span
      className={cn(
        "relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-brand-soft text-primary ring-1 ring-primary/10",
        className
      )}
    >
      <Wrench className="size-4" />
      {image ? (
        <span
          role="img"
          aria-label={`${title} service`}
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${JSON.stringify(image)})` }}
        />
      ) : null}
    </span>
  )
}

function formatPreferredDate(value: string) {
  if (!value) {
    return "Not set"
  }

  const date = parseISO(value)

  return Number.isNaN(date.getTime()) ? value : format(date, "MMM d, yyyy")
}

function AmountDisplay({ booking }: { booking: BookingRecord }) {
  const hasFinal =
    typeof booking.finalAmount === "number" && booking.finalAmount > 0

  return (
    <div>
      <p className="font-display text-[12.5px] font-semibold tabular-nums">
        {formatPrice(hasFinal ? booking.finalAmount! : booking.basePrice)}
      </p>
      <p className="mt-0.5 text-[10px] text-muted-foreground">
        {hasFinal ? `Base ${formatPrice(booking.basePrice)}` : "Base price"}
      </p>
    </div>
  )
}

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone,
}: {
  label: string
  value: number
  hint: string
  icon: typeof Clock3
  tone: keyof typeof STAT_TONES
}) {
  return (
    <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-[0_18px_45px_-42px_rgba(7,26,51,0.6)]">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[9.5px] font-bold tracking-[0.12em] text-muted-foreground/70 uppercase">
          {label}
        </p>
        <span
          className={cn(
            "grid size-8 place-items-center rounded-xl ring-1",
            STAT_TONES[tone]
          )}
        >
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-2 font-display text-[1.6rem] leading-none font-semibold tabular-nums">
        {value}
      </p>
      <p className="mt-1 text-[10px] text-muted-foreground">{hint}</p>
    </div>
  )
}

function PaymentNotice({ result }: { result: string }) {
  if (result === "success") {
    return (
      <div className="flex items-start gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.07] px-3.5 py-2.5 text-[11.5px] leading-relaxed text-emerald-800 dark:text-emerald-200">
        <BadgeCheck className="mt-0.5 size-4 shrink-0" />
        <p>
          Payment received. Your booking is marked as paid and the technician
          can see that the work has been settled.
        </p>
      </div>
    )
  }

  if (result === "cancelled") {
    return (
      <div className="flex items-start gap-2 rounded-xl border border-amber-500/20 bg-amber-500/[0.07] px-3.5 py-2.5 text-[11.5px] leading-relaxed text-amber-800 dark:text-amber-200">
        <CreditCard className="mt-0.5 size-4 shrink-0" />
        <p>
          Payment cancelled. Nothing was charged — you can try again from this
          page whenever you are ready.
        </p>
      </div>
    )
  }

  if (result === "failed") {
    return (
      <div className="flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/[0.06] px-3.5 py-2.5 text-[11.5px] leading-relaxed text-destructive">
        <XCircle className="mt-0.5 size-4 shrink-0" />
        <p>
          We could not verify that payment. If you were charged, contact
          HandiGo! support and we will sort it out.
        </p>
      </div>
    )
  }

  return null
}

function BookingActions({
  booking,
  paying,
  cancelling,
  onPay,
  onCancel,
}: {
  booking: BookingRecord
  paying: boolean
  cancelling: boolean
  onPay: (booking: BookingRecord) => void
  onCancel: (booking: BookingRecord) => void
}) {
  const canCancel = booking.status === "requested"
  const canPay =
    booking.status === "completed" && booking.paymentStatus === "unpaid"

  if (!canCancel && !canPay) {
    return <span className="text-[10.5px] text-muted-foreground">—</span>
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {canPay ? (
        <Button
          type="button"
          size="sm"
          onClick={() => onPay(booking)}
          disabled={paying}
          className="h-8 rounded-lg bg-[linear-gradient(135deg,#2f6df6_0%,#1e56e0_56%,#173fb8_100%)] px-2.5 text-[11px] font-semibold text-white shadow-[0_12px_24px_-14px_rgba(37,99,235,0.9)] transition-all hover:brightness-110 focus-visible:ring-3 focus-visible:ring-primary/35 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {paying ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <CreditCard className="size-3.5" />
          )}
          {paying ? "Starting…" : "Pay now"}
        </Button>
      ) : null}

      {canCancel ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onCancel(booking)}
          disabled={cancelling}
          className="h-8 rounded-lg border-destructive/20 px-2.5 text-[11px] font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <CalendarX2 className="size-3.5" />
          Cancel
        </Button>
      ) : null}
    </div>
  )
}

export function CustomerBookingsTable({
  bookings,
  paymentResult = "",
}: {
  bookings: BookingRecord[]
  paymentResult?: string
}) {
  const router = useRouter()
  const [, startTransition] = useTransition()

  const [cancelledIds, setCancelledIds] = useState<Set<string>>(() => new Set())
  const [cancelTarget, setCancelTarget] = useState<BookingRecord | null>(null)
  const [cancelling, setCancelling] = useState(false)
  const [payingId, setPayingId] = useState<string | null>(null)

  const items = useMemo(
    () =>
      bookings.map((booking) =>
        cancelledIds.has(booking.id)
          ? { ...booking, status: "cancelled" as const }
          : booking
      ),
    [bookings, cancelledIds]
  )

  const stats = useMemo(
    () => ({
      total: items.length,
      active: items.filter((booking) =>
        ACTIVE_STATUSES.includes(booking.status)
      ).length,
      completed: items.filter((booking) => booking.status === "completed")
        .length,
      paid: items.filter((booking) => booking.paymentStatus === "paid").length,
    }),
    [items]
  )

  function handleCancel() {
    if (!cancelTarget || cancelling) {
      return
    }

    const target = cancelTarget
    setCancelling(true)

    startTransition(async () => {
      try {
        const result = await cancelBookingRequest(target.id)

        if (!result.success) {
          toast.error(result.message)
          return
        }

        setCancelledIds((current) => {
          const next = new Set(current)
          next.add(target.id)
          return next
        })
        setCancelTarget(null)
        toast.success(result.message)
        router.refresh()
      } catch {
        toast.error("Could not cancel this request. Please try again.")
      } finally {
        setCancelling(false)
      }
    })
  }

  function handlePay(booking: BookingRecord) {
    if (payingId) {
      return
    }

    setPayingId(booking.id)

    startTransition(async () => {
      try {
        const result = await createBookingCheckout(booking.id)

        if (!result.success) {
          toast.error(result.message)
          return
        }

        window.location.assign(result.url)
      } catch {
        toast.error("Could not start the payment. Please try again.")
      } finally {
        setPayingId(null)
      }
    })
  }

  if (items.length === 0) {
    return (
      <div className="space-y-5">
        {paymentResult ? <PaymentNotice result={paymentResult} /> : null}

        <Empty className="border border-dashed border-border bg-card/70 py-14">
          <EmptyHeader>
            <EmptyMedia
              variant="icon"
              className="size-12 rounded-2xl bg-primary/10 text-primary"
            >
              <CalendarX2 className="size-5" />
            </EmptyMedia>
            <EmptyTitle className="text-base">No bookings yet</EmptyTitle>
            <EmptyDescription className="text-[11.5px] leading-relaxed">
              When you request a repair, it will appear here with its status,
              technician and payment details.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Link
              href="/services"
              className={cn(
                buttonVariants(),
                "h-9 rounded-xl bg-[linear-gradient(135deg,#2f6df6_0%,#1e56e0_56%,#173fb8_100%)] px-4 text-[12px] font-semibold text-white shadow-[0_12px_24px_-14px_rgba(37,99,235,0.9)] transition-all hover:brightness-110"
              )}
            >
              Browse services
              <ArrowRight className="size-3.5" />
            </Link>
          </EmptyContent>
        </Empty>
      </div>
    )
  }

  return (
    <>
      <div className="w-full space-y-5">
        {paymentResult ? <PaymentNotice result={paymentResult} /> : null}

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            label="Total bookings"
            value={stats.total}
            hint="All repair requests"
            icon={CalendarCheck2}
            tone="primary"
          />
          <StatCard
            label="Active"
            value={stats.active}
            hint="Requested, accepted or in progress"
            icon={Clock3}
            tone="amber"
          />
          <StatCard
            label="Completed"
            value={stats.completed}
            hint="Work finished"
            icon={CheckCircle2}
            tone="emerald"
          />
          <StatCard
            label="Paid"
            value={stats.paid}
            hint="Payments settled"
            icon={ReceiptText}
            tone="slate"
          />
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-bold tracking-[0.16em] text-primary uppercase">
              Repair history
            </p>
            <h2 className="display-title mt-1 text-xl sm:text-2xl">
              Your requests
            </h2>
          </div>
          <p className="text-[10.5px] text-muted-foreground">
            {items.length} booking{items.length === 1 ? "" : "s"} · newest first
          </p>
        </div>

        <div className="hidden overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[0_24px_60px_-50px_rgba(7,26,51,0.65)] xl:block">
          <Table>
            <TableHeader>
              <TableRow className="border-border/70 bg-muted/30 hover:bg-muted/30">
                {[
                  "Service",
                  "Technician",
                  "Preferred date",
                  "Amount",
                  "Status",
                  "Payment",
                  "Actions",
                ].map((heading) => (
                  <TableHead
                    key={heading}
                    scope="col"
                    className="px-4 py-2.5 text-[9.5px] font-bold tracking-[0.13em] text-muted-foreground/70 uppercase"
                  >
                    {heading}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>

            <TableBody>
              {items.map((booking) => (
                <TableRow
                  key={booking.id}
                  className="border-border/60 hover:bg-muted/20"
                >
                  <TableCell className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <BookingThumb
                        title={booking.serviceTitle}
                        image={booking.serviceImage}
                        className="size-10"
                      />
                      <div className="min-w-0">
                        <p className="max-w-[15rem] truncate text-[12px] font-semibold">
                          {booking.serviceTitle}
                        </p>
                        <p className="mt-0.5 max-w-[15rem] truncate text-[10px] text-muted-foreground">
                          {booking.category}
                        </p>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="px-4 py-3">
                    <p className="max-w-[10rem] truncate text-[11.5px] font-medium">
                      {booking.technicianName}
                    </p>
                  </TableCell>

                  <TableCell className="px-4 py-3">
                    <p className="text-[11.5px] font-medium whitespace-nowrap">
                      {formatPreferredDate(booking.preferredDate)}
                    </p>
                  </TableCell>

                  <TableCell className="px-4 py-3">
                    <AmountDisplay booking={booking} />
                  </TableCell>

                  <TableCell className="px-4 py-3">
                    <StatusBadge status={booking.status} />
                  </TableCell>

                  <TableCell className="px-4 py-3">
                    <PaymentBadge status={booking.paymentStatus} />
                  </TableCell>

                  <TableCell className="px-4 py-3">
                    <BookingActions
                      booking={booking}
                      paying={payingId === booking.id}
                      cancelling={cancelling && cancelTarget?.id === booking.id}
                      onPay={handlePay}
                      onCancel={setCancelTarget}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="grid gap-3 xl:hidden">
          {items.map((booking) => (
            <article
              key={booking.id}
              className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[0_18px_45px_-42px_rgba(7,26,51,0.6)]"
            >
              <div className="flex items-start gap-3 p-3.5">
                <BookingThumb
                  title={booking.serviceTitle}
                  image={booking.serviceImage}
                  className="size-14 rounded-xl"
                />

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[13px] leading-snug font-semibold">
                        {booking.serviceTitle}
                      </p>
                      <p className="mt-0.5 text-[10.5px] text-muted-foreground">
                        {booking.category}
                      </p>
                    </div>
                    <StatusBadge status={booking.status} />
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] text-muted-foreground">
                    <span className="inline-flex min-w-0 items-center gap-1">
                      <UserRound className="size-3.5 shrink-0 text-primary/70" />
                      <span className="truncate">{booking.technicianName}</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="size-3.5 shrink-0 text-primary/70" />
                      {formatPreferredDate(booking.preferredDate)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-border/60 bg-muted/15 px-3.5 py-2.5">
                <AmountDisplay booking={booking} />
                <PaymentBadge status={booking.paymentStatus} />
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-border/60 p-3">
                <BookingActions
                  booking={booking}
                  paying={payingId === booking.id}
                  cancelling={cancelling && cancelTarget?.id === booking.id}
                  onPay={handlePay}
                  onCancel={setCancelTarget}
                />
              </div>
            </article>
          ))}
        </div>

        <p className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-muted-foreground">
          <CalendarX2 className="mt-0.5 size-3.5 shrink-0 text-primary" />
          You can cancel a request while it is still waiting for the technician.
          Once the work is marked complete, pay securely from this page.
        </p>
      </div>

      <AlertDialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => {
          if (!open && !cancelling) {
            setCancelTarget(null)
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-destructive/10 text-destructive">
              <CalendarX2 />
            </AlertDialogMedia>
            <AlertDialogTitle>Cancel this repair request?</AlertDialogTitle>
            <AlertDialogDescription>
              {cancelTarget ? (
                <>
                  You are about to cancel{" "}
                  <span className="font-semibold text-foreground">
                    {cancelTarget.serviceTitle}
                  </span>{" "}
                  with {cancelTarget.technicianName}. This cannot be undone, but
                  you can always send a new request later.
                </>
              ) : null}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={cancelling}>
              Keep request
            </AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              onClick={handleCancel}
              disabled={cancelling}
              className="bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/30"
            >
              {cancelling ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <CalendarX2 className="size-4" />
              )}
              {cancelling ? "Cancelling…" : "Cancel request"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
