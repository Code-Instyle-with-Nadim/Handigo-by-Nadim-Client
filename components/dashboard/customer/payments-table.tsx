"use client"

import { useMemo, useState, type ReactNode } from "react"
import Link from "next/link"
import {
  BadgeCheck,
  CalendarCheck2,
  CalendarClock,
  Copy,
  Layers3,
  ReceiptText,
  Search,
  SearchX,
  ShieldCheck,
  UserRound,
  Wallet,
  X,
} from "lucide-react"
import { toast } from "sonner"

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
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { PaymentRecord } from "@/lib/dashboard-types"
import { formatPrice } from "@/lib/format"
import { cn } from "@/lib/utils"

const STAT_TONES = {
  primary: "bg-primary/10 text-primary ring-primary/10",
  emerald:
    "bg-emerald-500/10 text-emerald-600 ring-emerald-500/15 dark:text-emerald-400",
  amber: "bg-amber-500/10 text-amber-600 ring-amber-500/15 dark:text-amber-400",
  slate: "bg-slate-500/10 text-slate-600 ring-slate-500/15 dark:text-slate-300",
} as const

/**
 * Format in one fixed business timezone so the server-rendered HTML and the
 * browser hydration always agree on the date and time.
 */
const PAYMENT_TIME_ZONE = "Asia/Dhaka"

const paymentDateFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: PAYMENT_TIME_ZONE,
  month: "short",
  day: "numeric",
  year: "numeric",
})

const paymentTimeFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: PAYMENT_TIME_ZONE,
  hour: "numeric",
  minute: "2-digit",
})

function formatPaymentDate(value: string) {
  if (!value) {
    return { date: "Not recorded", time: "" }
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return { date: value, time: "" }
  }

  return {
    date: paymentDateFormatter.format(date),
    time: paymentTimeFormatter.format(date),
  }
}

function shortenId(value: string) {
  return value.length > 22 ? `${value.slice(0, 10)}…${value.slice(-7)}` : value
}

async function copyTransactionId(value: string) {
  try {
    await navigator.clipboard.writeText(value)
    toast.success("Transaction ID copied.")
  } catch {
    toast.error("Could not copy the transaction ID. Please select it manually.")
  }
}

function PaymentThumb({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "grid size-11 shrink-0 place-items-center rounded-xl bg-[linear-gradient(135deg,rgba(47,109,246,0.16),rgba(23,63,184,0.05))] text-primary ring-1 ring-primary/10",
        className
      )}
    >
      <ReceiptText className="size-4.5" />
    </span>
  )
}

function PaidBadge() {
  return (
    <Badge
      variant="outline"
      className="h-6 gap-1.5 rounded-full border-emerald-500/25 bg-emerald-500/10 px-2.5 text-[9.5px] font-bold tracking-[0.06em] text-emerald-700 uppercase dark:text-emerald-300"
    >
      <BadgeCheck className="size-3" />
      Paid
    </Badge>
  )
}

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone,
  valueClassName,
}: {
  label: string
  value: ReactNode
  hint: string
  icon: typeof Wallet
  tone: keyof typeof STAT_TONES
  valueClassName?: string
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
      <p
        className={cn(
          "mt-2 font-display text-[1.6rem] leading-none font-semibold tabular-nums",
          valueClassName
        )}
      >
        {value}
      </p>
      <p className="mt-1 text-[10px] text-muted-foreground">{hint}</p>
    </div>
  )
}

function TransactionId({
  value,
  className,
}: {
  value: string
  className?: string
}) {
  if (!value) {
    return (
      <span className={cn("text-[10.5px] text-muted-foreground", className)}>
        Not recorded
      </span>
    )
  }

  return (
    <div className={cn("flex min-w-0 items-center gap-1", className)}>
      <code
        title={value}
        className="max-w-[12rem] truncate rounded-md bg-muted/50 px-2 py-1 font-mono text-[10.5px] text-foreground/80 ring-1 ring-border/60"
      >
        {shortenId(value)}
      </code>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="Copy transaction ID"
        onClick={() => copyTransactionId(value)}
        className="shrink-0 rounded-md text-muted-foreground hover:bg-primary/10 hover:text-primary"
      >
        <Copy className="size-3.5" />
      </Button>
    </div>
  )
}

function BookingCaption({ bookingId }: { bookingId: string }) {
  return (
    <p className="mt-0.5 max-w-[17rem] truncate text-[10px] text-muted-foreground">
      {bookingId ? `Booking ${shortenId(bookingId)}` : "HandiGo! receipt"}
    </p>
  )
}

function PaymentsEmpty() {
  return (
    <Empty className="border border-dashed border-border bg-card/70 py-14">
      <EmptyHeader>
        <EmptyMedia
          variant="icon"
          className="size-12 rounded-2xl bg-primary/10 text-primary"
        >
          <ReceiptText className="size-5" />
        </EmptyMedia>
        <EmptyTitle className="text-base">No payments yet</EmptyTitle>
        <EmptyDescription className="text-[11.5px] leading-relaxed">
          When you pay for a completed booking, the receipt, transaction ID and
          payment date will appear here.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent className="flex flex-wrap items-center justify-center gap-2">
        <Link
          href="/dashboard/customer/bookings"
          className={cn(
            buttonVariants(),
            "h-9 rounded-xl bg-[linear-gradient(135deg,#2f6df6_0%,#1e56e0_56%,#173fb8_100%)] px-4 text-[12px] font-semibold text-white shadow-[0_12px_24px_-14px_rgba(37,99,235,0.9)] transition-all hover:brightness-110"
          )}
        >
          <CalendarCheck2 className="size-3.5" />
          View my bookings
        </Link>
        <Link
          href="/services"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-9 rounded-xl px-4 text-[12px] font-semibold"
          )}
        >
          Browse services
        </Link>
      </EmptyContent>
    </Empty>
  )
}

function NoResults({ query, onReset }: { query: string; onReset: () => void }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-12 text-center">
      <span className="mx-auto grid size-11 place-items-center rounded-2xl bg-muted text-muted-foreground">
        <SearchX className="size-5" />
      </span>
      <p className="mt-3 text-[13px] font-semibold">No matching payments</p>
      <p className="mx-auto mt-1 max-w-sm text-[11px] leading-relaxed text-muted-foreground">
        Nothing matches “{query}”. Try a service name, technician, booking or
        transaction ID.
      </p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onReset}
        className="mt-4 h-8 rounded-lg px-3 text-[11px] font-semibold"
      >
        Clear search
      </Button>
    </div>
  )
}

export function CustomerPaymentsTable({
  payments,
}: {
  payments: PaymentRecord[]
}) {
  const [query, setQuery] = useState("")
  const normalizedQuery = query.trim().toLowerCase()

  const stats = useMemo(() => {
    const total = payments.reduce(
      (sum, payment) =>
        sum + (Number.isFinite(payment.amount) ? payment.amount : 0),
      0
    )

    const latest = payments.reduce<PaymentRecord | null>((current, payment) => {
      if (!current) {
        return payment
      }

      return (Date.parse(payment.paidAt) || 0) >
        (Date.parse(current.paidAt) || 0)
        ? payment
        : current
    }, null)

    const services = new Set(
      payments.map((payment) => payment.serviceId || payment.serviceTitle)
    ).size

    return { total, latest, services }
  }, [payments])

  const filtered = useMemo(() => {
    if (!normalizedQuery) {
      return payments
    }

    return payments.filter((payment) =>
      [
        payment.serviceTitle,
        payment.technicianName,
        payment.transactionId,
        payment.bookingId,
        payment.serviceId,
      ].some((value) => value.toLowerCase().includes(normalizedQuery))
    )
  }, [payments, normalizedQuery])

  if (payments.length === 0) {
    return <PaymentsEmpty />
  }

  const latestDate = stats.latest
    ? formatPaymentDate(stats.latest.paidAt)
    : { date: "—", time: "" }

  return (
    <div className="w-full space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Total spent"
          value={formatPrice(stats.total)}
          hint="Across all paid bookings"
          icon={Wallet}
          tone="primary"
        />
        <StatCard
          label="Payments"
          value={payments.length}
          hint={
            payments.length === 1 ? "Completed payment" : "Completed payments"
          }
          icon={ReceiptText}
          tone="emerald"
        />
        <StatCard
          label="Latest payment"
          value={latestDate.date}
          hint={latestDate.time || "No payment date recorded"}
          icon={CalendarClock}
          tone="amber"
          valueClassName="text-[1.2rem] sm:text-[1.35rem]"
        />
        <StatCard
          label="Services paid"
          value={stats.services}
          hint="Different services covered"
          icon={Layers3}
          tone="slate"
        />
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[10px] font-bold tracking-[0.16em] text-primary uppercase">
            Billing history
          </p>
          <h2 className="display-title mt-1 text-xl sm:text-2xl">
            Your receipts
          </h2>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              inputMode="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search service, technician or ID"
              aria-label="Search payment history"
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
            {filtered.length} of {payments.length} payment
            {payments.length === 1 ? "" : "s"} · newest first
          </p>
        </div>
      </div>

      {filtered.length === 0 ? (
        <NoResults query={query.trim()} onReset={() => setQuery("")} />
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[0_24px_60px_-50px_rgba(7,26,51,0.65)] xl:block">
            <Table>
              <TableHeader>
                <TableRow className="border-border/70 bg-muted/30 hover:bg-muted/30">
                  {[
                    "Service",
                    "Technician",
                    "Amount",
                    "Transaction ID",
                    "Payment date",
                  ].map((heading) => (
                    <TableHead
                      key={heading}
                      scope="col"
                      className={cn(
                        "px-4 py-2.5 text-[9.5px] font-bold tracking-[0.13em] text-muted-foreground/70 uppercase",
                        heading === "Amount" && "text-right"
                      )}
                    >
                      {heading}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>

              <TableBody>
                {filtered.map((payment) => {
                  const paid = formatPaymentDate(payment.paidAt)

                  return (
                    <TableRow
                      key={payment.id}
                      className="border-border/60 hover:bg-muted/20"
                    >
                      <TableCell className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <PaymentThumb className="size-10" />
                          <div className="min-w-0">
                            <p className="max-w-[17rem] truncate text-[12px] font-semibold">
                              {payment.serviceTitle}
                            </p>
                            <BookingCaption bookingId={payment.bookingId} />
                          </div>
                        </div>
                      </TableCell>

                      <TableCell className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary/10 text-primary ring-1 ring-primary/10">
                            <UserRound className="size-3.5" />
                          </span>
                          <p className="max-w-[10rem] truncate text-[11.5px] font-medium">
                            {payment.technicianName}
                          </p>
                        </div>
                      </TableCell>

                      <TableCell className="px-4 py-3 text-right">
                        <p className="font-display text-[12.5px] font-semibold tabular-nums">
                          {formatPrice(payment.amount)}
                        </p>
                        <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400">
                          <BadgeCheck className="size-3" />
                          Paid
                        </p>
                      </TableCell>

                      <TableCell className="px-4 py-3">
                        <TransactionId value={payment.transactionId} />
                      </TableCell>

                      <TableCell className="px-4 py-3">
                        <p className="text-[11.5px] font-medium whitespace-nowrap">
                          {paid.date}
                        </p>
                        <p className="mt-0.5 text-[10px] text-muted-foreground">
                          {paid.time || "Time not recorded"}
                        </p>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>

          <div className="grid gap-3 xl:hidden">
            {filtered.map((payment) => {
              const paid = formatPaymentDate(payment.paidAt)

              return (
                <article
                  key={payment.id}
                  className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[0_18px_45px_-42px_rgba(7,26,51,0.6)]"
                >
                  <div className="flex items-start gap-3 p-3.5">
                    <PaymentThumb className="size-12 rounded-xl" />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[13px] leading-snug font-semibold">
                            {payment.serviceTitle}
                          </p>
                          <BookingCaption bookingId={payment.bookingId} />
                        </div>
                        <p className="shrink-0 font-display text-[14px] font-semibold tabular-nums">
                          {formatPrice(payment.amount)}
                        </p>
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] text-muted-foreground">
                        <span className="inline-flex min-w-0 items-center gap-1">
                          <UserRound className="size-3.5 shrink-0 text-primary/70" />
                          <span className="truncate">
                            {payment.technicianName}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <CalendarClock className="size-3.5 shrink-0 text-primary/70" />
                          {paid.date}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 bg-muted/15 px-3.5 py-2.5">
                    <div className="min-w-0">
                      <p className="text-[8.5px] font-bold tracking-[0.12em] text-muted-foreground/60 uppercase">
                        Transaction ID
                      </p>
                      <TransactionId
                        value={payment.transactionId}
                        className="mt-0.5"
                      />
                    </div>
                    <PaidBadge />
                  </div>
                </article>
              )
            })}
          </div>
        </>
      )}

      <p className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-muted-foreground">
        <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
        Payments are processed securely by Stripe. Dates are shown in Bangladesh
        time — keep the transaction ID handy if you contact support about a
        charge.
      </p>
    </div>
  )
}
