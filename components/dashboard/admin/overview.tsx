import Link from "next/link"
import { format, parseISO } from "date-fns"
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  ReceiptText,
  ShieldCheck,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react"

import { ApprovalBadge } from "@/components/dashboard/admin/approval-badge"
import { buttonVariants } from "@/components/ui/button"
import type { AdminOverview } from "@/lib/dashboard-types"
import { formatPrice } from "@/lib/format"
import { cn } from "@/lib/utils"

const STAT_TONES = {
  primary: "bg-primary/10 text-primary ring-primary/10",
  emerald:
    "bg-emerald-500/10 text-emerald-600 ring-emerald-500/15 dark:text-emerald-400",
  amber: "bg-amber-500/10 text-amber-600 ring-amber-500/15 dark:text-amber-400",
} as const

function formatSubmitted(value: string) {
  if (!value) {
    return "Date not recorded"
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

function ServiceThumb({ title, image }: { title: string; image: string }) {
  return (
    <span className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-brand-soft text-primary ring-1 ring-primary/10">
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

export function AdminOverviewPanel({ overview }: { overview: AdminOverview }) {
  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          label="Total users"
          value={overview.totalUsers}
          hint="Every registered HandiGo! account"
          icon={Users}
          tone="primary"
        />
        <StatCard
          label="Total technicians"
          value={overview.totalTechnicians}
          hint="Accounts that can list services"
          icon={Wrench}
          tone="emerald"
        />
        <StatCard
          label="Pending services"
          value={overview.pendingServices}
          hint="Listings waiting for your review"
          icon={Clock3}
          tone="amber"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[0_24px_60px_-50px_rgba(7,26,51,0.65)]">
          <header className="flex items-center justify-between gap-3 border-b border-border/60 px-4 py-3.5 sm:px-5">
            <div>
              <p className="text-[9.5px] font-bold tracking-[0.14em] text-primary uppercase">
                Review queue
              </p>
              <h2 className="display-title mt-1 text-lg">Pending services</h2>
            </div>
            <Link
              href="/dashboard/admin/services"
              className="inline-flex shrink-0 items-center gap-1 text-[10.5px] font-semibold text-primary underline-offset-4 hover:underline"
            >
              Review all
              <ArrowRight className="size-3" />
            </Link>
          </header>

          {overview.pendingServiceList.length > 0 ? (
            <ul className="divide-y divide-border/60">
              {overview.pendingServiceList.map((service) => (
                <li
                  key={service.id}
                  className="flex items-center gap-3 px-4 py-3 sm:px-5"
                >
                  <ServiceThumb title={service.title} image={service.image} />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-semibold">
                      {service.title}
                    </p>
                    <p className="mt-0.5 truncate text-[10.5px] text-muted-foreground">
                      {service.technicianName}
                      <span className="mx-1.5 text-border">•</span>
                      {service.category}
                      <span className="mx-1.5 text-border">•</span>
                      {formatSubmitted(service.createdAt)}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <p className="font-display text-[12px] font-semibold tabular-nums">
                      {formatPrice(service.basePrice)}
                    </p>
                    <ApprovalBadge status={service.approvalStatus} />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-5 py-12 text-center">
              <span className="mx-auto grid size-11 place-items-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="size-5" />
              </span>
              <p className="mt-3 text-[13px] font-semibold">
                Review queue is clear
              </p>
              <p className="mx-auto mt-1 max-w-xs text-[11px] leading-relaxed text-muted-foreground">
                New technician listings will appear here as soon as they are
                submitted.
              </p>
            </div>
          )}

          <div className="border-t border-border/60 bg-muted/15 px-4 py-3 sm:px-5">
            <Link
              href="/dashboard/admin/services"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-9 rounded-xl px-4 text-[11.5px] font-semibold"
              )}
            >
              Open service approval
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </section>

        <aside className="space-y-3">
          <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-[0_18px_45px_-42px_rgba(7,26,51,0.6)]">
            <p className="text-[9.5px] font-bold tracking-[0.14em] text-muted-foreground/70 uppercase">
              Shortcuts
            </p>
            <h2 className="display-title mt-1 text-base">Admin actions</h2>

            <div className="mt-3 space-y-2">
              <QuickAction
                href="/dashboard/admin/users"
                title="Manage users"
                description="Review roles and accounts"
                icon={Users}
              />
              <QuickAction
                href="/dashboard/admin/services"
                title="Service approval"
                description={`${overview.pendingServices} waiting for review`}
                icon={Wrench}
              />
              <QuickAction
                href="/dashboard/admin/bookings"
                title="All bookings"
                description="Every job across the platform"
                icon={CalendarDays}
              />
              <QuickAction
                href="/dashboard/admin/transactions"
                title="Transactions"
                description="Revenue and payment history"
                icon={ReceiptText}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-border/70 bg-brand-deep p-4 text-white shadow-[0_18px_45px_-42px_rgba(7,26,51,0.6)]">
            <div className="flex items-center gap-2">
              <span className="grid size-8 place-items-center rounded-lg bg-white/10 text-sky-300 ring-1 ring-white/10">
                <ShieldCheck className="size-4" />
              </span>
              <p className="text-[9.5px] font-bold tracking-[0.14em] text-sky-200/80 uppercase">
                Admin controls
              </p>
            </div>
            <p className="mt-3 text-[11.5px] leading-relaxed text-slate-300">
              Service approvals are recorded against your admin account. Review
              carefully before approving a listing.
            </p>
            <p className="mt-2 text-[10px] text-slate-400">
              You cannot change your own role.
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}
