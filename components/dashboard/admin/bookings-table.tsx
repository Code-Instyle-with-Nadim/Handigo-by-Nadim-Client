"use client"

import { useMemo, useState } from "react"
import { format, parseISO } from "date-fns"
import {
  BadgeCheck,
  CalendarDays,
  CalendarX2,
  CreditCard,
  Filter,
  Search,
  SearchX,
  UserRound,
  Wrench,
  X,
} from "lucide-react"

import { BookingStatusBadge } from "@/components/dashboard/customer/booking-status-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type {
  BookingRecord,
  BookingStatus,
  PaymentStatus,
} from "@/lib/dashboard-types"
import { formatPrice } from "@/lib/format"
import { cn } from "@/lib/utils"

type FilterValue = "all" | BookingStatus

const FILTER_OPTIONS: { value: FilterValue; label: string }[] = [
  { value: "all", label: "All" },
  { value: "requested", label: "Requested" },
  { value: "accepted", label: "Accepted" },
  { value: "in-progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "rejected", label: "Rejected" },
  { value: "cancelled", label: "Cancelled" },
]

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

const createdFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Dhaka",
  month: "short",
  day: "numeric",
  year: "numeric",
})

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

function formatCreated(value: string) {
  if (!value) {
    return ""
  }

  const date = new Date(value)

  return Number.isNaN(date.getTime()) ? value : createdFormatter.format(date)
}

function bookingAmount(booking: BookingRecord) {
  return booking.finalAmount && booking.finalAmount > 0
    ? booking.finalAmount
    : booking.basePrice
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)

  if (parts.length === 0) {
    return "HG"
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase()
  }

  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

function PersonCell({
  name,
  email,
  icon: Icon,
}: {
  name: string
  email: string
  icon: typeof UserRound
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary/10 font-display text-[8.5px] font-bold text-primary ring-1 ring-primary/10">
        {getInitials(name)}
      </span>
      <div className="min-w-0">
        <p className="truncate text-[11.5px] font-medium">{name}</p>
        <p className="flex items-center gap-1 truncate text-[9.5px] text-muted-foreground">
          <Icon className="size-2.5 shrink-0" />
          {email || "No email"}
        </p>
      </div>
    </div>
  )
}

function FilterEmpty({
  filter,
  hasQuery,
  onReset,
  onClearSearch,
}: {
  filter: FilterValue
  hasQuery: boolean
  onReset: () => void
  onClearSearch: () => void
}) {
  if (hasQuery) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-12 text-center">
        <span className="mx-auto grid size-11 place-items-center rounded-2xl bg-muted text-muted-foreground">
          <SearchX className="size-5" />
        </span>
        <p className="mt-3 text-[13px] font-semibold">No matching bookings</p>
        <p className="mx-auto mt-1 max-w-sm text-[11px] leading-relaxed text-muted-foreground">
          Try a service, customer, technician or email address.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onClearSearch}
          className="mt-4 h-8 rounded-lg px-3 text-[11px] font-semibold"
        >
          Clear search
        </Button>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-12 text-center">
      <span className="mx-auto grid size-11 place-items-center rounded-2xl bg-muted text-muted-foreground">
        <Filter className="size-5" />
      </span>
      <p className="mt-3 text-[13px] font-semibold">
        No {filter === "all" ? "" : `${filter.replace("-", " ")} `}bookings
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
        Show all bookings
      </Button>
    </div>
  )
}

export function AdminBookingsTable({
  bookings,
}: {
  bookings: BookingRecord[]
}) {
  const [filter, setFilter] = useState<FilterValue>("all")
  const [query, setQuery] = useState("")

  const counts = useMemo<Record<FilterValue, number>>(() => {
    const next: Record<FilterValue, number> = {
      all: bookings.length,
      requested: 0,
      accepted: 0,
      "in-progress": 0,
      completed: 0,
      rejected: 0,
      cancelled: 0,
    }

    for (const booking of bookings) {
      next[booking.status] += 1
    }

    return next
  }, [bookings])

  const normalizedQuery = query.trim().toLowerCase()

  const filtered = useMemo(() => {
    return bookings.filter((booking) => {
      if (filter !== "all" && booking.status !== filter) {
        return false
      }

      if (!normalizedQuery) {
        return true
      }

      return [
        booking.serviceTitle,
        booking.customerName,
        booking.customerEmail,
        booking.technicianName,
        booking.technicianEmail,
      ].some((value) => value.toLowerCase().includes(normalizedQuery))
    })
  }, [bookings, filter, normalizedQuery])

  if (bookings.length === 0) {
    return (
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
            Every customer booking across the platform will appear here.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <div className="w-full space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[10px] font-bold tracking-[0.16em] text-primary uppercase">
            Platform activity
          </p>
          <h2 className="display-title mt-1 text-xl sm:text-2xl">
            Every booking
          </h2>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {counts.all} booking{counts.all === 1 ? "" : "s"} · newest first ·
            read-only
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              inputMode="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search service, customer or technician"
              aria-label="Search bookings"
              className="h-10 rounded-xl border-border/70 bg-card pr-9 pl-9 text-[11.5px] shadow-[0_10px_30px_-26px_rgba(7,26,51,0.5)] focus-visible:border-primary/40 focus-visible:ring-primary/15"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 grid size-6 -translate-y-1/2 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            ) : null}
          </div>

          <p className="text-[10.5px] text-muted-foreground">
            {filtered.length} of {bookings.length} booking
            {bookings.length === 1 ? "" : "s"}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {FILTER_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={filter === option.value}
            onClick={() => setFilter(option.value)}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[11px] font-semibold transition-colors",
              filter === option.value
                ? "border-primary/25 bg-primary/10 text-primary"
                : "border-border/70 bg-card text-muted-foreground hover:border-primary/20 hover:bg-brand-soft hover:text-primary"
            )}
          >
            {option.label}
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 text-[9px] tabular-nums",
                filter === option.value
                  ? "bg-primary/15 text-primary"
                  : "bg-muted text-muted-foreground"
              )}
            >
              {counts[option.value]}
            </span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <FilterEmpty
          filter={filter}
          hasQuery={normalizedQuery.length > 0}
          onReset={() => setFilter("all")}
          onClearSearch={() => setQuery("")}
        />
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[0_24px_60px_-50px_rgba(7,26,51,0.65)] xl:block">
            <Table className="min-w-[72rem] table-fixed">
              <colgroup>
                <col className="w-[22%]" />
                <col className="w-[17%]" />
                <col className="w-[15%]" />
                <col className="w-[11%]" />
                <col className="w-[11%]" />
                <col className="w-[10%]" />
                <col className="w-[14%]" />
              </colgroup>
              <TableHeader>
                <TableRow className="border-border/70 bg-muted/30 hover:bg-muted/30">
                  {[
                    "Service",
                    "Customer",
                    "Technician",
                    "Preferred date",
                    "Status",
                    "Payment",
                    "Amount",
                  ].map((heading) => (
                    <TableHead
                      key={heading}
                      scope="col"
                      className={cn(
                        "py-2.5 text-[9.5px] font-bold tracking-[0.13em] text-muted-foreground/70 uppercase",
                        heading === "Amount" ? "px-4 text-right" : "px-4",
                        (heading === "Status" || heading === "Payment") &&
                          "px-3"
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
                    <TableCell className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <span className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-brand-soft text-primary ring-1 ring-primary/10">
                          <Wrench className="size-4" />
                          {booking.serviceImage ? (
                            <span
                              role="img"
                              aria-label={booking.serviceTitle}
                              className="absolute inset-0 bg-cover bg-center"
                              style={{
                                backgroundImage: `url(${JSON.stringify(
                                  booking.serviceImage
                                )})`,
                              }}
                            />
                          ) : null}
                        </span>
                        <div className="min-w-0">
                          <p
                            className="line-clamp-2 text-[12px] leading-snug font-semibold"
                            title={booking.serviceTitle}
                          >
                            {booking.serviceTitle}
                          </p>
                          <p className="mt-0.5 truncate text-[10px] text-muted-foreground">
                            {booking.category}
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="px-4 py-3">
                      <PersonCell
                        name={booking.customerName}
                        email={booking.customerEmail}
                        icon={UserRound}
                      />
                    </TableCell>

                    <TableCell className="px-4 py-3">
                      <PersonCell
                        name={booking.technicianName}
                        email={booking.technicianEmail}
                        icon={Wrench}
                      />
                    </TableCell>

                    <TableCell className="px-4 py-3">
                      <p className="text-[11px] font-medium whitespace-nowrap">
                        {formatPreferredDate(booking.preferredDate)}
                      </p>
                      {booking.createdAt ? (
                        <p className="mt-0.5 text-[9.5px] whitespace-nowrap text-muted-foreground">
                          Booked {formatCreated(booking.createdAt)}
                        </p>
                      ) : null}
                    </TableCell>

                    <TableCell className="px-3 py-3">
                      <BookingStatusBadge status={booking.status} />
                    </TableCell>

                    <TableCell className="px-3 py-3">
                      <PaymentBadge status={booking.paymentStatus} />
                    </TableCell>

                    <TableCell className="px-4 py-3 text-right">
                      <p className="font-display text-[12.5px] font-semibold tabular-nums">
                        {formatPrice(bookingAmount(booking))}
                      </p>
                      <p className="mt-0.5 text-[9.5px] text-muted-foreground">
                        {booking.finalAmount && booking.finalAmount > 0
                          ? "Final"
                          : "Base price"}
                      </p>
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
                  <span className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-brand-soft text-primary ring-1 ring-primary/10">
                    <Wrench className="size-4" />
                    {booking.serviceImage ? (
                      <span
                        role="img"
                        aria-label={booking.serviceTitle}
                        className="absolute inset-0 bg-cover bg-center"
                        style={{
                          backgroundImage: `url(${JSON.stringify(
                            booking.serviceImage
                          )})`,
                        }}
                      />
                    ) : null}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[13px] leading-snug font-semibold">
                          {booking.serviceTitle}
                        </p>
                        <p className="mt-0.5 truncate text-[10.5px] text-muted-foreground">
                          {booking.category}
                        </p>
                      </div>
                      <p className="shrink-0 font-display text-[13px] font-semibold tabular-nums">
                        {formatPrice(bookingAmount(booking))}
                      </p>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <BookingStatusBadge status={booking.status} />
                      <PaymentBadge status={booking.paymentStatus} />
                    </div>
                  </div>
                </div>

                <div className="grid gap-2 border-t border-border/60 bg-muted/15 px-3.5 py-2.5 sm:grid-cols-2">
                  <div>
                    <p className="text-[8.5px] font-bold tracking-[0.12em] text-muted-foreground/60 uppercase">
                      Customer
                    </p>
                    <p className="mt-0.5 truncate text-[11px] font-medium">
                      {booking.customerName}
                    </p>
                    <p className="truncate text-[9.5px] text-muted-foreground">
                      {booking.customerEmail || "No email"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[8.5px] font-bold tracking-[0.12em] text-muted-foreground/60 uppercase">
                      Technician
                    </p>
                    <p className="mt-0.5 truncate text-[11px] font-medium">
                      {booking.technicianName}
                    </p>
                    <p className="truncate text-[9.5px] text-muted-foreground">
                      {booking.technicianEmail || "No email"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[8.5px] font-bold tracking-[0.12em] text-muted-foreground/60 uppercase">
                      Preferred date
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-[10.5px]">
                      <CalendarDays className="size-3 text-primary/70" />
                      {formatPreferredDate(booking.preferredDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[8.5px] font-bold tracking-[0.12em] text-muted-foreground/60 uppercase">
                      Amount
                    </p>
                    <p className="mt-0.5 text-[10.5px] text-muted-foreground">
                      {booking.finalAmount && booking.finalAmount > 0
                        ? "Final amount"
                        : "Base price"}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      <p className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-muted-foreground">
        <CalendarDays className="mt-0.5 size-3.5 shrink-0 text-primary" />
        This view is read-only. Booking status and payment changes are handled
        by the assigned technician and the customer payment flow.
      </p>
    </div>
  )
}
