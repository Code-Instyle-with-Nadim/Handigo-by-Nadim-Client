"use client"

import { useMemo, useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { format, parseISO } from "date-fns"
import {
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Filter,
  Loader2,
  MapPin,
  Phone,
  Play,
  Wrench,
  XCircle,
} from "lucide-react"
import { toast } from "sonner"

import { BookingStatusBadge } from "@/components/dashboard/customer/booking-status-badge"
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  acceptBookingRequest,
  completeBookingWork,
  rejectBookingRequest,
  startBookingWork,
} from "@/lib/actions/TechnicianBooking"
import type {
  BookingRecord,
  BookingStatus,
  PaymentStatus,
} from "@/lib/dashboard-types"
import { formatPrice } from "@/lib/format"
import { cn } from "@/lib/utils"

type RequestFilter =
  "all" | "requested" | "accepted" | "in-progress" | "completed"

type PendingAction = {
  id: string
  action: "accept" | "reject" | "start"
}

type BookingPatch = Partial<
  Pick<BookingRecord, "status" | "finalAmount" | "paymentStatus">
>

const FILTER_OPTIONS: { value: RequestFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "requested", label: "Requested" },
  { value: "accepted", label: "Accepted" },
  { value: "in-progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
]

const PRIMARY_ACTION_CLASS =
  "h-8 rounded-lg bg-[linear-gradient(135deg,#2f6df6_0%,#1e56e0_56%,#173fb8_100%)] px-2.5 text-[11px] font-semibold text-white shadow-[0_12px_24px_-14px_rgba(37,99,235,0.9)] transition-all hover:brightness-110 focus-visible:ring-3 focus-visible:ring-primary/35 disabled:cursor-not-allowed disabled:opacity-70"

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

function formatPreferredDate(value: string) {
  if (!value) {
    return "Not set"
  }

  const date = parseISO(value)

  return Number.isNaN(date.getTime()) ? value : format(date, "MMM d, yyyy")
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)

  if (parts.length === 0) {
    return "C"
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase()
  }

  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

function CustomerAvatar({ name }: { name: string }) {
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-soft font-display text-[10px] font-bold tracking-[0.04em] text-primary ring-1 ring-primary/10">
      {getInitials(name)}
    </span>
  )
}

function BookingActions({
  booking,
  pending,
  onAccept,
  onReject,
  onStart,
  onComplete,
}: {
  booking: BookingRecord
  pending: PendingAction | null
  onAccept: (booking: BookingRecord) => void
  onReject: (booking: BookingRecord) => void
  onStart: (booking: BookingRecord) => void
  onComplete: (booking: BookingRecord) => void
}) {
  const busy = pending !== null
  const accepting = pending?.id === booking.id && pending.action === "accept"
  const rejecting = pending?.id === booking.id && pending.action === "reject"
  const starting = pending?.id === booking.id && pending.action === "start"

  if (booking.status === "requested") {
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <Button
          type="button"
          size="sm"
          onClick={() => onAccept(booking)}
          disabled={busy}
          className={PRIMARY_ACTION_CLASS}
        >
          {accepting ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <CheckCircle2 className="size-3.5" />
          )}
          {accepting ? "Accepting…" : "Accept"}
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onReject(booking)}
          disabled={busy}
          className="h-8 rounded-lg border-destructive/20 px-2.5 text-[11px] font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          {rejecting ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <XCircle className="size-3.5" />
          )}
          {rejecting ? "Rejecting…" : "Reject"}
        </Button>
      </div>
    )
  }

  if (booking.status === "accepted") {
    return (
      <Button
        type="button"
        size="sm"
        onClick={() => onStart(booking)}
        disabled={busy}
        className={PRIMARY_ACTION_CLASS}
      >
        {starting ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <Play className="size-3.5" />
        )}
        {starting ? "Starting…" : "Start work"}
      </Button>
    )
  }

  if (booking.status === "in-progress") {
    return (
      <Button
        type="button"
        size="sm"
        onClick={() => onComplete(booking)}
        disabled={busy}
        className={PRIMARY_ACTION_CLASS}
      >
        <CheckCircle2 className="size-3.5" />
        Mark completed
      </Button>
    )
  }

  if (booking.status === "completed") {
    return <PaymentBadge status={booking.paymentStatus} />
  }

  return <span className="text-[10.5px] text-muted-foreground">—</span>
}

function FilterEmpty({
  filter,
  onReset,
}: {
  filter: RequestFilter
  onReset: () => void
}) {
  const label =
    FILTER_OPTIONS.find((option) => option.value === filter)?.label ??
    "matching"

  return (
    <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-12 text-center">
      <span className="mx-auto grid size-11 place-items-center rounded-2xl bg-muted text-muted-foreground">
        <Filter className="size-5" />
      </span>
      <p className="mt-3 text-[13px] font-semibold">
        No {label.toLowerCase()} requests
      </p>
      <p className="mt-1 text-[11px] text-muted-foreground">
        Nothing matches this filter right now.
      </p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onReset}
        className="mt-4 h-8 rounded-lg px-3 text-[11px] font-semibold"
      >
        Show all requests
      </Button>
    </div>
  )
}

export function TechnicianRequestsTable({
  bookings,
}: {
  bookings: BookingRecord[]
}) {
  const router = useRouter()
  const [, startTransition] = useTransition()

  const [patches, setPatches] = useState<Record<string, BookingPatch>>({})
  const [filter, setFilter] = useState<RequestFilter>("all")
  const [pending, setPending] = useState<PendingAction | null>(null)
  const [rejectTarget, setRejectTarget] = useState<BookingRecord | null>(null)
  const [completeTarget, setCompleteTarget] = useState<BookingRecord | null>(
    null
  )
  const [finalAmount, setFinalAmount] = useState("")
  const [completing, setCompleting] = useState(false)
  const rejecting =
    pending?.action === "reject" &&
    rejectTarget !== null &&
    pending.id === rejectTarget.id

  const items = useMemo(
    () =>
      bookings.map((booking) =>
        patches[booking.id] ? { ...booking, ...patches[booking.id] } : booking
      ),
    [bookings, patches]
  )

  const counts = useMemo<Record<RequestFilter, number>>(() => {
    const next: Record<RequestFilter, number> = {
      all: items.length,
      requested: 0,
      accepted: 0,
      "in-progress": 0,
      completed: 0,
    }

    for (const item of items) {
      switch (item.status) {
        case "requested":
          next.requested += 1
          break
        case "accepted":
          next.accepted += 1
          break
        case "in-progress":
          next["in-progress"] += 1
          break
        case "completed":
          next.completed += 1
          break
        default:
          break
      }
    }

    return next
  }, [items])

  const filtered = useMemo(
    () =>
      filter === "all" ? items : items.filter((item) => item.status === filter),
    [filter, items]
  )

  function updateStatus(booking: BookingRecord, status: BookingStatus) {
    setPatches((current) => ({
      ...current,
      [booking.id]: { ...current[booking.id], status },
    }))
  }

  function handleStatusAction(
    booking: BookingRecord,
    action: "accept" | "reject" | "start",
    options?: { onSuccess?: () => void }
  ) {
    if (pending) {
      return
    }

    setPending({ id: booking.id, action })

    startTransition(async () => {
      try {
        const result =
          action === "accept"
            ? await acceptBookingRequest(booking.id)
            : action === "reject"
              ? await rejectBookingRequest(booking.id)
              : await startBookingWork(booking.id)

        if (!result.success) {
          toast.error(result.message)
          return
        }

        updateStatus(
          booking,
          action === "accept"
            ? "accepted"
            : action === "reject"
              ? "rejected"
              : "in-progress"
        )
        options?.onSuccess?.()
        toast.success(result.message)
        router.refresh()
      } catch {
        toast.error("Could not update this request. Please try again.")
      } finally {
        setPending(null)
      }
    })
  }

  function handleRejectConfirm() {
    if (!rejectTarget || pending) {
      return
    }

    handleStatusAction(rejectTarget, "reject", {
      onSuccess: () => setRejectTarget(null),
    })
  }

  function openCompleteDialog(booking: BookingRecord) {
    setCompleteTarget(booking)
    setFinalAmount(booking.basePrice > 0 ? String(booking.basePrice) : "")
  }

  function handleComplete(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!completeTarget || completing) {
      return
    }

    const target = completeTarget
    const amount = Number(finalAmount)

    if (!Number.isFinite(amount) || amount <= 0) {
      toast.error("Enter a final amount greater than 0.")
      return
    }

    setCompleting(true)

    startTransition(async () => {
      try {
        const result = await completeBookingWork(target.id, amount)

        if (!result.success) {
          toast.error(result.message)
          return
        }

        setPatches((current) => ({
          ...current,
          [target.id]: {
            ...current[target.id],
            status: "completed",
            finalAmount: amount,
            paymentStatus: "unpaid",
          },
        }))
        setCompleteTarget(null)
        toast.success(result.message)
        router.refresh()
      } catch {
        toast.error("Could not complete this job. Please try again.")
      } finally {
        setCompleting(false)
      }
    })
  }

  if (items.length === 0) {
    return (
      <Empty className="border border-dashed border-border bg-card/70 py-14">
        <EmptyHeader>
          <EmptyMedia
            variant="icon"
            className="size-12 rounded-2xl bg-primary/10 text-primary"
          >
            <ClipboardList className="size-5" />
          </EmptyMedia>
          <EmptyTitle className="text-base">No booking requests yet</EmptyTitle>
          <EmptyDescription className="text-[11.5px] leading-relaxed">
            When a customer books one of your services, their request will
            appear here with everything you need to plan the visit.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Link
            href="/dashboard/technician/my-services"
            className={cn(
              buttonVariants(),
              "h-9 rounded-xl bg-[linear-gradient(135deg,#2f6df6_0%,#1e56e0_56%,#173fb8_100%)] px-4 text-[12px] font-semibold text-white shadow-[0_12px_24px_-14px_rgba(37,99,235,0.9)] transition-all hover:brightness-110"
            )}
          >
            <Wrench className="size-3.5" />
            Manage my services
          </Link>
        </EmptyContent>
      </Empty>
    )
  }

  return (
    <>
      <div className="w-full space-y-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {FILTER_OPTIONS.map((option) => {
              const active = filter === option.value

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setFilter(option.value)}
                  aria-pressed={active}
                  className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[11px] font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-primary/25",
                    active
                      ? "border-primary/20 bg-primary/10 text-primary"
                      : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {option.label}
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[9px] tabular-nums",
                      active
                        ? "bg-primary/15 text-primary"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {counts[option.value]}
                  </span>
                </button>
              )
            })}
          </div>

          <p className="text-[10.5px] text-muted-foreground">
            {filtered.length} of {items.length} request
            {items.length === 1 ? "" : "s"} · newest first
          </p>
        </div>

        {filtered.length === 0 ? (
          <FilterEmpty filter={filter} onReset={() => setFilter("all")} />
        ) : (
          <>
            <div className="hidden overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[0_24px_60px_-50px_rgba(7,26,51,0.65)] xl:block">
              <Table className="min-w-[68rem] table-fixed">
                <colgroup>
                  <col className="w-[15%]" />
                  <col className="w-[19%]" />
                  <col className="w-[11%]" />
                  <col className="w-[15%]" />
                  <col className="w-[14%]" />
                  <col className="w-[12%]" />
                  <col className="w-[14%]" />
                </colgroup>
                <TableHeader>
                  <TableRow className="border-border/70 bg-muted/30 hover:bg-muted/30">
                    {[
                      "Customer",
                      "Service",
                      "Preferred date",
                      "Address",
                      "Problem",
                      "Status",
                      "Actions",
                    ].map((heading) => (
                      <TableHead
                        key={heading}
                        scope="col"
                        className={cn(
                          "py-2.5 text-[9.5px] font-bold tracking-[0.13em] text-muted-foreground/70 uppercase",
                          heading === "Actions" || heading === "Status"
                            ? "px-3"
                            : "px-4"
                        )}
                      >
                        {heading}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {filtered.map((booking) => (
                    <TableRow
                      key={booking.id}
                      className="border-border/60 hover:bg-muted/20"
                    >
                      <TableCell className="px-4 py-3 whitespace-normal">
                        <div className="flex items-center gap-2.5">
                          <CustomerAvatar name={booking.customerName} />
                          <div className="min-w-0">
                            <p className="max-w-[11rem] truncate text-[12px] font-semibold">
                              {booking.customerName}
                            </p>
                            <p className="mt-0.5 flex items-center gap-1 text-[10px] text-muted-foreground">
                              <Phone className="size-3 shrink-0" />
                              <span className="max-w-[10rem] truncate">
                                {booking.customerPhone || "Not provided"}
                              </span>
                            </p>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell className="px-4 py-3 whitespace-normal">
                        <div className="flex items-center gap-2.5">
                          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-soft text-primary ring-1 ring-primary/10">
                            <Wrench className="size-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="line-clamp-2 max-w-[12rem] text-[12px] leading-snug font-semibold">
                              {booking.serviceTitle}
                            </p>
                            <p className="mt-0.5 max-w-[12rem] truncate text-[10px] text-muted-foreground">
                              {booking.category}
                            </p>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell className="px-4 py-3">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium whitespace-nowrap">
                          <CalendarDays className="size-3.5 text-primary/70" />
                          {formatPreferredDate(booking.preferredDate)}
                        </span>
                      </TableCell>

                      <TableCell className="px-4 py-3 whitespace-normal">
                        <p
                          className="line-clamp-2 max-w-[13rem] text-[11px] leading-relaxed text-muted-foreground"
                          title={booking.customerAddress}
                        >
                          {booking.customerAddress || "Not provided"}
                        </p>
                      </TableCell>

                      <TableCell className="px-4 py-3 whitespace-normal">
                        <p
                          className="line-clamp-2 max-w-[18rem] text-[11px] leading-relaxed text-muted-foreground"
                          title={booking.problemDescription}
                        >
                          {booking.problemDescription ||
                            "No description provided"}
                        </p>
                      </TableCell>

                      <TableCell className="px-3 py-3">
                        <BookingStatusBadge status={booking.status} />
                      </TableCell>

                      <TableCell className="px-3 py-3">
                        <BookingActions
                          booking={booking}
                          pending={pending}
                          onAccept={(item) =>
                            handleStatusAction(item, "accept")
                          }
                          onReject={setRejectTarget}
                          onStart={(item) => handleStatusAction(item, "start")}
                          onComplete={openCompleteDialog}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="grid gap-3 xl:hidden">
              {filtered.map((booking) => (
                <article
                  key={booking.id}
                  className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[0_18px_45px_-42px_rgba(7,26,51,0.6)]"
                >
                  <div className="flex items-start gap-3 p-3.5">
                    <CustomerAvatar name={booking.customerName} />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-[13px] leading-snug font-semibold">
                            {booking.customerName}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1 text-[10.5px] text-muted-foreground">
                            <Phone className="size-3 shrink-0" />
                            <span className="truncate">
                              {booking.customerPhone || "Not provided"}
                            </span>
                          </p>
                        </div>
                        <BookingStatusBadge status={booking.status} />
                      </div>

                      <div className="mt-2.5 rounded-xl bg-muted/30 p-2.5">
                        <p className="text-[12px] font-semibold">
                          {booking.serviceTitle}
                        </p>
                        <p className="mt-0.5 text-[10px] text-muted-foreground">
                          {booking.category}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <CalendarDays className="size-3.5 shrink-0 text-primary/70" />
                            {formatPreferredDate(booking.preferredDate)}
                          </span>
                          <span className="inline-flex min-w-0 items-center gap-1">
                            <MapPin className="size-3.5 shrink-0 text-primary/70" />
                            <span className="truncate">
                              {booking.customerAddress ||
                                "Address not provided"}
                            </span>
                          </span>
                        </div>
                      </div>

                      <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-muted-foreground">
                        {booking.problemDescription ||
                          "No description provided"}
                      </p>
                    </div>
                  </div>

                  {booking.status === "requested" ||
                  booking.status === "accepted" ||
                  booking.status === "in-progress" ||
                  booking.status === "completed" ? (
                    <div className="flex items-center justify-end border-t border-border/60 bg-muted/15 p-3">
                      <BookingActions
                        booking={booking}
                        pending={pending}
                        onAccept={(item) => handleStatusAction(item, "accept")}
                        onReject={setRejectTarget}
                        onStart={(item) => handleStatusAction(item, "start")}
                        onComplete={openCompleteDialog}
                      />
                    </div>
                  ) : null}
                </article>
              ))}
            </div>
          </>
        )}

        <p className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-muted-foreground">
          <ClipboardList className="mt-0.5 size-3.5 shrink-0 text-primary" />
          Accept only the jobs you can attend. Once you mark a job completed,
          the customer can pay the final amount from their bookings page.
        </p>
      </div>

      <Dialog
        open={Boolean(completeTarget)}
        onOpenChange={(open) => {
          if (!open && !completing) {
            setCompleteTarget(null)
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Complete this job</DialogTitle>
            <DialogDescription>
              Enter the final amount for{" "}
              <span className="font-semibold text-foreground">
                {completeTarget?.serviceTitle ?? "this job"}
              </span>
              . It is pre-filled with the service base price.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleComplete} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="final-amount">Final amount (USD)</Label>
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-[12px] text-muted-foreground">
                  $
                </span>
                <Input
                  id="final-amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  inputMode="decimal"
                  value={finalAmount}
                  onChange={(event) => setFinalAmount(event.target.value)}
                  className="pl-6"
                  autoFocus
                />
              </div>
              <p className="text-[10.5px] text-muted-foreground">
                Base price: {formatPrice(completeTarget?.basePrice ?? 0)}. You
                can adjust this to the actual work completed.
              </p>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCompleteTarget(null)}
                disabled={completing}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={completing}
                className={PRIMARY_ACTION_CLASS}
              >
                {completing ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="size-3.5" />
                )}
                {completing ? "Completing…" : "Complete job"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open && !pending) {
            setRejectTarget(null)
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-destructive/10 text-destructive">
              <XCircle />
            </AlertDialogMedia>
            <AlertDialogTitle>Reject this booking request?</AlertDialogTitle>
            <AlertDialogDescription>
              {rejectTarget ? (
                <>
                  You are about to reject the request from{" "}
                  <span className="font-semibold text-foreground">
                    {rejectTarget.customerName}
                  </span>{" "}
                  for{" "}
                  <span className="font-semibold text-foreground">
                    {rejectTarget.serviceTitle}
                  </span>
                  . The customer will see it as rejected and cannot reopen the
                  same request.
                </>
              ) : null}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={rejecting}>
              Keep request
            </AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              onClick={handleRejectConfirm}
              disabled={rejecting}
              className="bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/30"
            >
              {rejecting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <XCircle className="size-4" />
              )}
              {rejecting ? "Rejecting…" : "Reject request"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
