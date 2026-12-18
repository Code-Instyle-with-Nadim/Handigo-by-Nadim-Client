"use client"

import { useMemo, useState, type ReactNode } from "react"
import {
  BadgeCheck,
  CalendarClock,
  Copy,
  ReceiptText,
  Search,
  SearchX,
  ShieldCheck,
  TrendingUp,
  UserRound,
  Wallet,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react"
import { toast } from "sonner"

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

const paymentDateFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Dhaka",
  month: "short",
  day: "numeric",
  year: "numeric",
})

const paymentTimeFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Dhaka",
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

function getInitials(name: string, email: string) {
  const source = name.trim() || email.split("@")[0] || "HG"
  const parts = source.split(/\s+/).filter(Boolean)

  if (parts.length > 1) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }

  return source.slice(0, 2).toUpperCase()
}

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone,
  valueClassName,
  featured = false,
}: {
  label: string
  value: ReactNode
  hint: string
  icon: LucideIcon
  tone: keyof typeof STAT_TONES
  valueClassName?: string
  featured?: boolean
}) {
  if (featured) {
    return (
      <div className="relative overflow-hidden rounded-2xl bg-brand-deep p-4 text-white shadow-[0_18px_45px_-42px_rgba(7,26,51,0.6)]">
        <div
          aria-hidden="true"
          className="absolute -top-10 -right-10 size-32 rounded-full bg-sky-400/10 blur-2xl"
        />
        <div className="relative flex items-center justify-between gap-2">
          <p className="text-[9.5px] font-bold tracking-[0.12em] text-sky-200/80 uppercase">
            {label}
          </p>
          <span className="grid size-9 place-items-center rounded-xl bg-white/10 text-sky-300 ring-1 ring-white/10">
            <Icon className="size-4.5" />
          </span>
        </div>
        <p
          className={cn(
            "relative mt-3 font-display text-[2rem] leading-none font-semibold tabular-nums",
            valueClassName
          )}
        >
          {value}
        </p>
        <p className="relative mt-1.5 text-[10.5px] text-slate-300">{hint}</p>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-[0_18px_45px_-42px_rgba(7,26,51,0.6)]">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[9.5px] font-bold tracking-[0.12em] text-muted-foreground/70 uppercase">
          {label}
        </p>
        <span
          className={cn(
            "grid size-9 place-items-center rounded-xl ring-1",
            STAT_TONES[tone]
          )}
        >
          <Icon className="size-4.5" />
        </span>
      </div>
      <p
        className={cn(
          "mt-3 font-display text-[1.6rem] leading-none font-semibold tabular-nums",
          valueClassName
        )}
      >
        {value}
      </p>
      <p className="mt-1.5 text-[10.5px] text-muted-foreground">{hint}</p>
    </div>
  )
}

function PersonCell({
  name,
  email,
  icon: Icon,
}: {
  name: string
  email: string
  icon: LucideIcon
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary/10 font-display text-[8.5px] font-bold text-primary ring-1 ring-primary/10">
        {getInitials(name, email)}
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

function TransactionId({ value }: { value: string }) {
  if (!value) {
    return (
      <span className="text-[10.5px] text-muted-foreground">Not recorded</span>
    )
  }

  return (
    <div className="flex min-w-0 items-center gap-1">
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

export function AdminTransactionsTable({
  payments,
  totalRevenue,
}: {
  payments: PaymentRecord[]
  totalRevenue: number
}) {
  const [query, setQuery] = useState("")
  const normalizedQuery = query.trim().toLowerCase()

  const stats = useMemo(() => {
    const latest = payments.reduce<PaymentRecord | null>((current, payment) => {
      if (!current) {
        return payment
      }

      return (Date.parse(payment.paidAt) || 0) >
        (Date.parse(current.paidAt) || 0)
        ? payment
        : current
    }, null)

    const average = payments.length > 0 ? totalRevenue / payments.length : 0

    return { latest, average }
  }, [payments, totalRevenue])

  const filtered = useMemo(() => {
    if (!normalizedQuery) {
      return payments
    }

    return payments.filter((payment) =>
      [
        payment.customerName,
        payment.customerEmail,
        payment.technicianName,
        payment.technicianEmail,
        payment.serviceTitle,
        payment.transactionId,
        payment.bookingId,
      ].some((value) => value.toLowerCase().includes(normalizedQuery))
    )
  }, [payments, normalizedQuery])

  const latestDate = stats.latest
    ? formatPaymentDate(stats.latest.paidAt)
    : { date: "—", time: "" }

  return (
    <div className="w-full space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total revenue"
          value={formatPrice(totalRevenue)}
          hint={`Across ${payments.length} payment${payments.length === 1 ? "" : "s"}`}
          icon={TrendingUp}
          tone="emerald"
          featured
        />
        <StatCard
          label="Payments"
          value={payments.length}
          hint={
            payments.length === 1
              ? "Completed transaction"
              : "Completed transactions"
          }
          icon={ReceiptText}
          tone="emerald"
        />
        <StatCard
          label="Average payment"
          value={formatPrice(stats.average)}
          hint="Mean value per transaction"
          icon={Wallet}
          tone="amber"
        />
        <StatCard
          label="Latest payment"
          value={latestDate.date}
          hint={latestDate.time || "No payment date recorded"}
          icon={CalendarClock}
          tone="slate"
          valueClassName="text-[1.2rem] sm:text-[1.35rem]"
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-bold tracking-[0.16em] text-primary uppercase">
            Revenue ledger
          </p>
          <h2 className="display-title mt-1 text-xl sm:text-2xl">
            All transactions
          </h2>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Every payment recorded in the platform · newest first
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
              placeholder="Search customer, service or transaction"
              aria-label="Search transactions"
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
            {filtered.length} of {payments.length} transaction
            {payments.length === 1 ? "" : "s"}
          </p>
        </div>
      </div>

      {payments.length === 0 ? (
        <Empty className="border border-dashed border-border bg-card/70 py-14">
          <EmptyHeader>
            <EmptyMedia
              variant="icon"
              className="size-12 rounded-2xl bg-primary/10 text-primary"
            >
              <ReceiptText className="size-5" />
            </EmptyMedia>
            <EmptyTitle className="text-base">No transactions yet</EmptyTitle>
            <EmptyDescription className="text-[11.5px] leading-relaxed">
              Payments will appear here as customers settle completed bookings.
              Total revenue is currently $0.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-12 text-center">
          <span className="mx-auto grid size-11 place-items-center rounded-2xl bg-muted text-muted-foreground">
            <SearchX className="size-5" />
          </span>
          <p className="mt-3 text-[13px] font-semibold">
            No matching transactions
          </p>
          <p className="mx-auto mt-1 max-w-sm text-[11px] leading-relaxed text-muted-foreground">
            Try a customer, technician, service or transaction ID.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setQuery("")}
            className="mt-4 h-8 rounded-lg px-3 text-[11px] font-semibold"
          >
            Clear search
          </Button>
        </div>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[0_24px_60px_-50px_rgba(7,26,51,0.65)] xl:block">
            <Table className="min-w-[70rem] table-fixed">
              <colgroup>
                <col className="w-[17%]" />
                <col className="w-[17%]" />
                <col className="w-[22%]" />
                <col className="w-[11%]" />
                <col className="w-[20%]" />
                <col className="w-[13%]" />
              </colgroup>
              <TableHeader>
                <TableRow className="border-border/70 bg-muted/30 hover:bg-muted/30">
                  {[
                    "Customer",
                    "Technician",
                    "Service",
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
                        <PersonCell
                          name={payment.customerName}
                          email={payment.customerEmail}
                          icon={UserRound}
                        />
                      </TableCell>

                      <TableCell className="px-4 py-3">
                        <PersonCell
                          name={payment.technicianName}
                          email={payment.technicianEmail}
                          icon={Wrench}
                        />
                      </TableCell>

                      <TableCell className="px-4 py-3">
                        <p
                          className="line-clamp-2 text-[12px] leading-snug font-semibold"
                          title={payment.serviceTitle}
                        >
                          {payment.serviceTitle}
                        </p>
                        <p className="mt-0.5 truncate text-[10px] text-muted-foreground">
                          {payment.bookingId
                            ? `Booking ${shortenId(payment.bookingId)}`
                            : "HandiGo! payment"}
                        </p>
                      </TableCell>

                      <TableCell className="px-4 py-3 text-right">
                        <p className="font-display text-[12.5px] font-semibold tabular-nums">
                          {formatPrice(payment.amount)}
                        </p>
                        <p className="mt-0.5 inline-flex items-center gap-1 text-[9.5px] text-emerald-600 dark:text-emerald-400">
                          <BadgeCheck className="size-3" />
                          Paid
                        </p>
                      </TableCell>

                      <TableCell className="px-4 py-3">
                        <TransactionId value={payment.transactionId} />
                      </TableCell>

                      <TableCell className="px-4 py-3">
                        <p className="text-[11px] font-medium whitespace-nowrap">
                          {paid.date}
                        </p>
                        <p className="mt-0.5 text-[9.5px] text-muted-foreground">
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
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[linear-gradient(135deg,rgba(47,109,246,0.16),rgba(23,63,184,0.05))] text-primary ring-1 ring-primary/10">
                      <ReceiptText className="size-4.5" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[13px] leading-snug font-semibold">
                            {payment.serviceTitle}
                          </p>
                          <p className="mt-0.5 truncate text-[10.5px] text-muted-foreground">
                            {payment.customerName}
                          </p>
                        </div>
                        <p className="shrink-0 font-display text-[13px] font-semibold tabular-nums">
                          {formatPrice(payment.amount)}
                        </p>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-muted-foreground">
                        <span className="inline-flex min-w-0 items-center gap-1">
                          <Wrench className="size-3 shrink-0 text-primary/70" />
                          <span className="truncate">
                            {payment.technicianName}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <CalendarClock className="size-3 shrink-0 text-primary/70" />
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
                      <div className="mt-0.5">
                        <TransactionId value={payment.transactionId} />
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      className="h-6 gap-1.5 rounded-full border-emerald-500/25 bg-emerald-500/10 px-2.5 text-[9.5px] font-bold tracking-[0.06em] text-emerald-700 uppercase dark:text-emerald-300"
                    >
                      <BadgeCheck className="size-3" />
                      Paid
                    </Badge>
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
        time. Total revenue is the sum of every payment document in the
        collection.
      </p>
    </div>
  )
}
