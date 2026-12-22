import Link from "next/link"
import { format, parseISO } from "date-fns"
import {
  ArrowRight,
  CalendarCheck2,
  CalendarClock,
  CalendarX2,
  CheckCircle2,
  ClipboardList,
  Clock3,
  CreditCard,
  ReceiptText,
  Search,
  ShieldCheck,
  Wrench,
  type LucideIcon,
} from "lucide-react"

import { BookingStatusBadge } from "@/components/dashboard/customer/booking-status-badge"
import {
  BOOKING_STATUS_COLORS,
  BOOKING_STATUS_LABELS,
  BOOKING_STATUS_ORDER,
  ChartCard,
  ColumnChart,
  DonutChart,
} from "@/components/dashboard/overview-charts"
import { buttonVariants } from "@/components/ui/button"
import { buildMonthlyCountSeries } from "@/lib/chart-utils"
import type { BookingRecord, BookingStatus } from "@/lib/dashboard-types"
import { formatPrice } from "@/lib/format"
import { cn } from "@/lib/utils"

const ACTIVE_STATUSES: BookingStatus[] = [
  "requested",
  "accepted",
  "in-progress",
]

const STAT_TONES = {
  primary: "bg-primary/10 text-primary ring-primary/10",
  amber: "bg-amber-500/10 text-amber-600 ring-amber-500/15 dark:text-amber-400",
  emerald:
    "bg-emerald-500/10 text-emerald-600 ring-emerald-500/15 dark:text-emerald-400",
} as const

function formatPreferredDate(value: string) {
  if (!value) {
    return "Date not set"
  }

  const date = parseISO(value)

  return Number.isNaN(date.getTime()) ? value : format(date, "MMM d, yyyy")
}

function bookingAmount(booking: BookingRecord) {
  return booking.finalAmount && booking.finalAmount > 0
    ? booking.finalAmount
    : booking.basePrice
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
  icon: LucideIcon
  tone: keyof typeof STAT_TONES
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-border/70 bg-card p-4 shadow-[0_18px_45px_-42px_rgba(7,26,51,0.6)]">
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
      <p className="mt-3 font-display text-[2rem] leading-none font-semibold tabular-nums">
        {value}
      </p>
      <p className="mt-1.5 text-[10.5px] text-muted-foreground">{hint}</p>
    </div>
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
        "relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-brand-soft text-primary ring-1 ring-primary/10",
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

function QuickAction({
  href,
  title,
  description,
  icon: Icon,
}: {
  href: string
  title: string
  description: string
  icon: LucideIcon
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-2.5 rounded-xl border border-border/60 bg-muted/20 px-3 py-2.5 transition-colors hover:border-primary/20 hover:bg-brand-soft"
    >
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
        <Icon className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[11.5px] font-semibold">{title}</span>
        <span className="block truncate text-[9.5px] text-muted-foreground">
          {description}
        </span>
      </span>
      <ArrowRight className="size-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
    </Link>
  )
}

function BillingPanel({
  unpaidCompleted,
  paidCount,
}: {
  unpaidCompleted: number
  paidCount: number
}) {
  if (unpaidCompleted > 0) {
    return (
      <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.07] p-4">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-amber-500/15 text-amber-600 ring-1 ring-amber-500/20 dark:text-amber-400">
            <CreditCard className="size-4.5" />
          </span>
          <div className="min-w-0">
            <p className="text-[9px] font-bold tracking-[0.12em] text-amber-700/80 uppercase dark:text-amber-300/80">
              Payment due
            </p>
            <p className="text-[11.5px] font-semibold">
              {unpaidCompleted} completed job
              {unpaidCompleted === 1 ? "" : "s"} to settle
            </p>
          </div>
        </div>
        <p className="mt-2 text-[10.5px] leading-relaxed text-muted-foreground">
          Finished work is ready to pay securely with Stripe from your bookings.
        </p>
        <Link
          href="/dashboard/customer/bookings"
          className="mt-3 inline-flex items-center gap-1 text-[10.5px] font-semibold text-amber-700 underline-offset-4 hover:underline dark:text-amber-300"
        >
          Review and pay
          <ArrowRight className="size-3" />
        </Link>
      </div>
    )
  }

  if (paidCount > 0) {
    return (
      <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.07] p-4">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-500/15 text-emerald-600 ring-1 ring-emerald-500/20 dark:text-emerald-400">
            <ShieldCheck className="size-4.5" />
          </span>
          <div className="min-w-0">
            <p className="text-[9px] font-bold tracking-[0.12em] text-emerald-700/80 uppercase dark:text-emerald-300/80">
              All settled
            </p>
            <p className="text-[11.5px] font-semibold">
              {paidCount} paid booking{paidCount === 1 ? "" : "s"}
            </p>
          </div>
        </div>
        <p className="mt-2 text-[10.5px] leading-relaxed text-muted-foreground">
          Your receipts and transaction IDs are always available in payment
          history.
        </p>
        <Link
          href="/dashboard/customer/payments"
          className="mt-3 inline-flex items-center gap-1 text-[10.5px] font-semibold text-emerald-700 underline-offset-4 hover:underline dark:text-emerald-300"
        >
          View payment history
          <ArrowRight className="size-3" />
        </Link>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-border/70 bg-card p-4">
      <div className="flex items-center gap-2.5">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-slate-500/10 text-slate-600 ring-1 ring-slate-500/15 dark:text-slate-300">
          <ReceiptText className="size-4.5" />
        </span>
        <div className="min-w-0">
          <p className="text-[9px] font-bold tracking-[0.12em] text-muted-foreground/70 uppercase">
            Billing
          </p>
          <p className="text-[11.5px] font-semibold">No payments due</p>
        </div>
      </div>
      <p className="mt-2 text-[10.5px] leading-relaxed text-muted-foreground">
        Once a technician completes a job, you will be able to pay for it here.
      </p>
      <Link
        href="/dashboard/customer/payments"
        className="mt-3 inline-flex items-center gap-1 text-[10.5px] font-semibold text-primary underline-offset-4 hover:underline"
      >
        Payment history
        <ArrowRight className="size-3" />
      </Link>
    </div>
  )
}

export function CustomerOverview({ bookings }: { bookings: BookingRecord[] }) {
  const activeJobs = bookings.filter((booking) =>
    ACTIVE_STATUSES.includes(booking.status)
  ).length
  const completedJobs = bookings.filter(
    (booking) => booking.status === "completed"
  ).length
  const paidCount = bookings.filter(
    (booking) => booking.paymentStatus === "paid"
  ).length
  const unpaidCompleted = bookings.filter(
    (booking) =>
      booking.status === "completed" && booking.paymentStatus === "unpaid"
  ).length
  const recentBookings = bookings.slice(0, 4)
  const statusChartData = BOOKING_STATUS_ORDER.map((status) => ({
    key: status,
    label: BOOKING_STATUS_LABELS[status],
    value: bookings.filter((booking) => booking.status === status).length,
    color: BOOKING_STATUS_COLORS[status],
  }))
  const monthlyBookingData = buildMonthlyCountSeries(
    bookings,
    (booking) => booking.createdAt,
    6
  ).map((point) => ({
    key: point.key,
    label: point.label,
    value: point.count,
    hint: point.fullLabel,
  }))

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          label="Total requests"
          value={bookings.length}
          hint="Every repair request you have sent"
          icon={ClipboardList}
          tone="primary"
        />
        <StatCard
          label="Active jobs"
          value={activeJobs}
          hint="Requested, accepted or in progress"
          icon={Clock3}
          tone="amber"
        />
        <StatCard
          label="Completed jobs"
          value={completedJobs}
          hint="Work your technicians have finished"
          icon={CheckCircle2}
          tone="emerald"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard
          eyebrow="Activity"
          title="Requests per month"
          description="Bookings you created over the last 6 months"
        >
          <ColumnChart
            data={monthlyBookingData}
            ariaLabel="Your booking requests per month for the last six months"
            color="var(--chart-1)"
            formatValue={(value) =>
              `${value} request${value === 1 ? "" : "s"}`
            }
            emptyMessage="You have not created any requests in the last 6 months."
          />
        </ChartCard>

        <ChartCard
          eyebrow="Status mix"
          title="Requests by status"
          description="Where every repair request currently stands"
        >
          <DonutChart
            data={statusChartData}
            ariaLabel="Your repair requests grouped by booking status"
            centerLabel="Requests"
            formatValue={(value) =>
              `${value} request${value === 1 ? "" : "s"}`
            }
            emptyMessage="Send your first repair request to see this chart."
          />
        </ChartCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[0_24px_60px_-50px_rgba(7,26,51,0.65)]">
          <header className="flex items-center justify-between gap-3 border-b border-border/60 px-4 py-3.5 sm:px-5">
            <div>
              <p className="text-[9.5px] font-bold tracking-[0.14em] text-primary uppercase">
                Recent activity
              </p>
              <h2 className="display-title mt-1 text-lg">Latest bookings</h2>
            </div>
            <Link
              href="/dashboard/customer/bookings"
              className="inline-flex shrink-0 items-center gap-1 text-[10.5px] font-semibold text-primary underline-offset-4 hover:underline"
            >
              View all
              <ArrowRight className="size-3" />
            </Link>
          </header>

          {recentBookings.length > 0 ? (
            <ul className="divide-y divide-border/60">
              {recentBookings.map((booking) => (
                <li
                  key={booking.id}
                  className="flex items-center gap-3 px-4 py-3 sm:px-5"
                >
                  <BookingThumb
                    title={booking.serviceTitle}
                    image={booking.serviceImage}
                  />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-semibold">
                      {booking.serviceTitle}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 truncate text-[10.5px] text-muted-foreground">
                      <CalendarClock className="size-3 shrink-0 text-primary/60" />
                      {formatPreferredDate(booking.preferredDate)}
                      <span className="text-border">•</span>
                      <span className="truncate">{booking.technicianName}</span>
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <p className="font-display text-[12px] font-semibold tabular-nums">
                      {formatPrice(bookingAmount(booking))}
                    </p>
                    <BookingStatusBadge status={booking.status} />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-5 py-12 text-center">
              <span className="mx-auto grid size-11 place-items-center rounded-2xl bg-primary/10 text-primary">
                <CalendarX2 className="size-5" />
              </span>
              <p className="mt-3 text-[13px] font-semibold">No bookings yet</p>
              <p className="mx-auto mt-1 max-w-xs text-[11px] leading-relaxed text-muted-foreground">
                Send your first repair request and track its progress right
                here.
              </p>
              <Link
                href="/services"
                className={cn(
                  buttonVariants(),
                  "mt-4 h-9 rounded-xl bg-[linear-gradient(135deg,#2f6df6_0%,#1e56e0_56%,#173fb8_100%)] px-4 text-[12px] font-semibold text-white shadow-[0_12px_24px_-14px_rgba(37,99,235,0.9)] transition-all hover:brightness-110"
                )}
              >
                Browse services
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          )}
        </section>

        <aside className="space-y-3">
          <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-[0_18px_45px_-42px_rgba(7,26,51,0.6)]">
            <p className="text-[9.5px] font-bold tracking-[0.14em] text-muted-foreground/70 uppercase">
              Shortcuts
            </p>
            <h2 className="display-title mt-1 text-base">Quick actions</h2>

            <div className="mt-3 space-y-2">
              <QuickAction
                href="/dashboard/customer/bookings"
                title="My bookings"
                description="Track, cancel or pay"
                icon={CalendarCheck2}
              />
              <QuickAction
                href="/dashboard/customer/payments"
                title="Payment history"
                description="Receipts and transaction IDs"
                icon={ReceiptText}
              />
              <QuickAction
                href="/services"
                title="Browse services"
                description="Find your next repair"
                icon={Search}
              />
            </div>
          </div>

          <BillingPanel
            unpaidCompleted={unpaidCompleted}
            paidCount={paidCount}
          />
        </aside>
      </div>
    </div>
  )
}
