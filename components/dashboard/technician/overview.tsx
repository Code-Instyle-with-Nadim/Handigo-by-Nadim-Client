import Link from "next/link"
import { format, parseISO } from "date-fns"
import {
  ArrowRight,
  BadgeCheck,
  CalendarClock,
  ClipboardList,
  Clock3,
  Plus,
  Wrench,
  type LucideIcon,
} from "lucide-react"

import { BookingStatusBadge } from "@/components/dashboard/customer/booking-status-badge"
import {
  APPROVAL_STATUS_COLORS,
  APPROVAL_STATUS_LABELS,
  APPROVAL_STATUS_ORDER,
  ChartCard,
  ColumnChart,
  DonutChart,
} from "@/components/dashboard/overview-charts"
import { buttonVariants } from "@/components/ui/button"
import { buildMonthlyCountSeries } from "@/lib/chart-utils"
import type { BookingRecord, ServiceRecord } from "@/lib/dashboard-types"
import { cn } from "@/lib/utils"

const STAT_TONES = {
  primary: "bg-primary/10 text-primary ring-primary/10",
  emerald:
    "bg-emerald-500/10 text-emerald-600 ring-emerald-500/15 dark:text-emerald-400",
  amber: "bg-amber-500/10 text-amber-600 ring-amber-500/15 dark:text-amber-400",
} as const

function formatPreferredDate(value: string) {
  if (!value) {
    return "Date not set"
  }

  const date = parseISO(value)

  return Number.isNaN(date.getTime()) ? value : format(date, "MMM d, yyyy")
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

export function TechnicianOverview({
  services,
  bookings,
}: {
  services: ServiceRecord[]
  bookings: BookingRecord[]
}) {
  const totalServices = services.length
  const approvedServices = services.filter(
    (service) => service.approvalStatus === "approved"
  ).length
  const pendingRequests = bookings.filter(
    (booking) => booking.status === "requested"
  ).length
  const recentRequests = bookings.slice(0, 4)
  const approvalChartData = APPROVAL_STATUS_ORDER.map((status) => ({
    key: status,
    label: APPROVAL_STATUS_LABELS[status],
    value: services.filter((service) => service.approvalStatus === status)
      .length,
    color: APPROVAL_STATUS_COLORS[status],
  }))
  const monthlyRequestData = buildMonthlyCountSeries(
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
          label="Total services"
          value={totalServices}
          hint="Every listing on your account"
          icon={Wrench}
          tone="primary"
        />
        <StatCard
          label="Approved services"
          value={approvedServices}
          hint="Live on the public services page"
          icon={BadgeCheck}
          tone="emerald"
        />
        <StatCard
          label="Pending requests"
          value={pendingRequests}
          hint="New bookings waiting for your reply"
          icon={Clock3}
          tone="amber"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard
          eyebrow="Activity"
          title="Requests per month"
          description="New booking requests received over the last 6 months"
        >
          <ColumnChart
            data={monthlyRequestData}
            ariaLabel="Booking requests received per month for the last six months"
            color="var(--chart-2)"
            formatValue={(value) =>
              `${value} request${value === 1 ? "" : "s"}`
            }
            emptyMessage="No booking requests in the last 6 months yet."
          />
        </ChartCard>

        <ChartCard
          eyebrow="Catalogue"
          title="Service approvals"
          description="Your listings grouped by approval status"
        >
          <DonutChart
            data={approvalChartData}
            ariaLabel="Your services grouped by approval status"
            centerLabel="Services"
            formatValue={(value) =>
              `${value} service${value === 1 ? "" : "s"}`
            }
            emptyMessage="Add your first service to see this chart."
          />
        </ChartCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="self-start overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[0_24px_60px_-50px_rgba(7,26,51,0.65)]">
          <header className="flex items-center justify-between gap-3 border-b border-border/60 px-4 py-3.5 sm:px-5">
            <div>
              <p className="text-[9.5px] font-bold tracking-[0.14em] text-primary uppercase">
                Recent activity
              </p>
              <h2 className="display-title mt-1 text-lg">Latest requests</h2>
            </div>
            <Link
              href="/dashboard/technician/requests"
              className="inline-flex shrink-0 items-center gap-1 text-[10.5px] font-semibold text-primary underline-offset-4 hover:underline"
            >
              View all
              <ArrowRight className="size-3" />
            </Link>
          </header>

          {recentRequests.length > 0 ? (
            <ul className="divide-y divide-border/60">
              {recentRequests.map((booking) => (
                <li
                  key={booking.id}
                  className="flex items-center gap-3 px-4 py-3 sm:px-5"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-soft font-display text-[10px] font-bold tracking-[0.04em] text-primary ring-1 ring-primary/10">
                    {getInitials(booking.customerName)}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-semibold">
                      {booking.customerName}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 truncate text-[10.5px] text-muted-foreground">
                      <CalendarClock className="size-3 shrink-0 text-primary/60" />
                      {formatPreferredDate(booking.preferredDate)}
                      <span className="text-border">•</span>
                      <span className="truncate">{booking.serviceTitle}</span>
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <BookingStatusBadge status={booking.status} />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-5 py-12 text-center">
              <span className="mx-auto grid size-11 place-items-center rounded-2xl bg-primary/10 text-primary">
                <ClipboardList className="size-5" />
              </span>
              <p className="mt-3 text-[13px] font-semibold">No requests yet</p>
              <p className="mx-auto mt-1 max-w-xs text-[11px] leading-relaxed text-muted-foreground">
                New customer bookings will appear here as soon as they come in.
              </p>
              <Link
                href="/dashboard/technician/my-services"
                className={cn(
                  buttonVariants(),
                  "mt-4 h-9 rounded-xl bg-[linear-gradient(135deg,#2f6df6_0%,#1e56e0_56%,#173fb8_100%)] px-4 text-[12px] font-semibold text-white shadow-[0_12px_24px_-14px_rgba(37,99,235,0.9)] transition-all hover:brightness-110"
                )}
              >
                Review my services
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
                href="/dashboard/technician/requests"
                title="Manage requests"
                description="Accept, start and complete jobs"
                icon={ClipboardList}
              />
              <QuickAction
                href="/dashboard/technician/my-services"
                title="My services"
                description="Edit listings and availability"
                icon={Wrench}
              />
              <QuickAction
                href="/dashboard/technician/add-service"
                title="Add a service"
                description="Grow your public catalogue"
                icon={Plus}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-primary/20 bg-primary/[0.055] p-4">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15">
                <Clock3 className="size-4.5" />
              </span>
              <div className="min-w-0">
                <p className="text-[9px] font-bold tracking-[0.12em] text-primary/80 uppercase">
                  Keep customers moving
                </p>
                <p className="text-[11.5px] font-semibold">
                  Reply to new requests promptly
                </p>
              </div>
            </div>
            <p className="mt-2 text-[10.5px] leading-relaxed text-muted-foreground">
              Accept the jobs you can attend, start the work on the day, and
              mark the job completed once it is finished.
            </p>
            <Link
              href="/dashboard/technician/requests"
              className="mt-3 inline-flex items-center gap-1 text-[10.5px] font-semibold text-primary underline-offset-4 hover:underline"
            >
              Open request queue
              <ArrowRight className="size-3" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  )
}
