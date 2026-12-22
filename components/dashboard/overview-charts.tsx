import { ChartColumn } from "lucide-react"

import type {
  ApprovalStatus,
  BookingStatus,
} from "@/lib/dashboard-types"
import { cn } from "@/lib/utils"

export const BOOKING_STATUS_ORDER: BookingStatus[] = [
  "requested",
  "accepted",
  "in-progress",
  "completed",
  "rejected",
  "cancelled",
]

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  requested: "Requested",
  accepted: "Accepted",
  "in-progress": "In progress",
  completed: "Completed",
  rejected: "Rejected",
  cancelled: "Cancelled",
}

export const BOOKING_STATUS_COLORS: Record<BookingStatus, string> = {
  requested: "#3b82f6",
  accepted: "#0ea5e9",
  "in-progress": "#f59e0b",
  completed: "#10b981",
  rejected: "#ef4444",
  cancelled: "#94a3b8",
}

export const APPROVAL_STATUS_ORDER: ApprovalStatus[] = [
  "approved",
  "pending",
  "rejected",
]

export const APPROVAL_STATUS_LABELS: Record<ApprovalStatus, string> = {
  approved: "Approved",
  pending: "Pending review",
  rejected: "Rejected",
}

export const APPROVAL_STATUS_COLORS: Record<ApprovalStatus, string> = {
  approved: "#10b981",
  pending: "#f59e0b",
  rejected: "#ef4444",
}

const DEFAULT_DONUT_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
]

const numberFormatter = new Intl.NumberFormat("en-US")

function defaultFormatNumber(value: number) {
  return numberFormatter.format(Number.isFinite(value) ? value : 0)
}

function formatScaled(scaled: number) {
  if (Math.abs(scaled) >= 10) {
    return Math.round(scaled).toString()
  }

  return (Math.round(scaled * 10) / 10).toString()
}

function defaultFormatCompact(value: number) {
  if (!Number.isFinite(value) || value === 0) {
    return "0"
  }

  const absolute = Math.abs(value)

  if (absolute >= 1_000) {
    const scaled = value / 1_000

    return `${formatScaled(scaled)}k`
  }

  return Number.isInteger(value)
    ? String(value)
    : value.toFixed(1).replace(/\.0$/, "")
}

export function ChartCard({
  eyebrow,
  title,
  description,
  action,
  children,
  className,
}: {
  eyebrow?: string
  title: string
  description?: string
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        "flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[0_24px_60px_-50px_rgba(7,26,51,0.65)]",
        className
      )}
    >
      <header className="flex items-start justify-between gap-3 border-b border-border/60 px-4 py-3.5 sm:px-5">
        <div className="min-w-0">
          {eyebrow ? (
            <p className="text-[9.5px] font-bold tracking-[0.14em] text-primary uppercase">
              {eyebrow}
            </p>
          ) : null}
          <h2 className="display-title mt-1 text-[1.05rem] leading-tight">
            {title}
          </h2>
          {description ? (
            <p className="mt-1 text-[10.5px] leading-relaxed text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
        {action ? <div className="shrink-0 pt-0.5">{action}</div> : null}
      </header>

      <div className="flex-1 p-4 sm:p-5">{children}</div>
    </section>
  )
}

function ChartEmpty({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/70 bg-muted/20 px-4 py-8 text-center">
      <span className="grid size-10 place-items-center rounded-xl bg-card text-muted-foreground ring-1 ring-border/70">
        <ChartColumn className="size-4.5" />
      </span>
      <p className="mt-3 text-[11.5px] font-semibold">No chart data yet</p>
      <p className="mt-1 max-w-xs text-[10.5px] leading-relaxed text-muted-foreground">
        {message}
      </p>
    </div>
  )
}

export type ColumnDatum = {
  key?: string
  label: string
  value: number
  hint?: string
}

export function ColumnChart({
  data,
  ariaLabel,
  color = "var(--chart-1)",
  formatValue = defaultFormatNumber,
  formatTick,
  height = 176,
  emptyMessage = "There is no activity to chart yet.",
}: {
  data: ColumnDatum[]
  ariaLabel: string
  color?: string
  formatValue?: (value: number) => string
  formatTick?: (value: number) => string
  height?: number
  emptyMessage?: string
}) {
  const safeData = data.map((point, index) => ({
    ...point,
    key: point.key ?? `${point.label}-${index}`,
    value:
      Number.isFinite(point.value) && point.value > 0 ? point.value : 0,
  }))
  const maxValue = safeData.reduce(
    (highest, point) => Math.max(highest, point.value),
    0
  )
  const tickFormatter = formatTick ?? defaultFormatCompact

  if (safeData.length === 0 || maxValue <= 0) {
    return <ChartEmpty message={emptyMessage} />
  }

  return (
    <div>
      <div role="img" aria-label={ariaLabel}>
        <div className="flex items-stretch gap-2 sm:gap-3" style={{ height }}>
          {safeData.map((point) => {
            const hasValue = point.value > 0
            const heightPercent = hasValue
              ? Math.max(4, Math.min(100, (point.value / maxValue) * 100))
              : 0

            return (
              <div
                key={point.key}
                className="flex h-full min-w-0 flex-1 flex-col items-center gap-1.5"
              >
                <span className="text-[9.5px] font-semibold tabular-nums text-muted-foreground">
                  {hasValue ? tickFormatter(point.value) : "0"}
                </span>
                <div className="flex w-full flex-1 items-end justify-center">
                  <div
                    className="w-full max-w-10 rounded-t-lg transition-[height] duration-500"
                    style={{
                      height: `${heightPercent}%`,
                      minHeight: hasValue ? 6 : 2,
                      backgroundColor: hasValue ? color : "var(--muted)",
                      opacity: hasValue ? 0.92 : 1,
                    }}
                    title={`${point.hint ?? point.label}: ${formatValue(
                      point.value
                    )}`}
                  />
                </div>
              </div>
            )
          })}
        </div>

        <div className="mt-2 flex gap-2 sm:gap-3">
          {safeData.map((point) => (
            <span
              key={point.key}
              className="min-w-0 flex-1 truncate text-center text-[9.5px] font-semibold tracking-[0.04em] text-muted-foreground uppercase"
            >
              {point.label}
            </span>
          ))}
        </div>
      </div>

      <ul className="sr-only">
        {safeData.map((point) => (
          <li key={point.key}>
            {point.hint ?? point.label}: {formatValue(point.value)}
          </li>
        ))}
      </ul>
    </div>
  )
}

export type DonutDatum = {
  key?: string
  label: string
  value: number
  color?: string
}

export function DonutChart({
  data,
  ariaLabel,
  centerLabel = "Total",
  centerValue,
  formatValue = defaultFormatNumber,
  formatCenter,
  emptyMessage = "There is no data to chart yet.",
}: {
  data: DonutDatum[]
  ariaLabel: string
  centerLabel?: string
  centerValue?: string | number
  formatValue?: (value: number) => string
  formatCenter?: (value: number) => string
  emptyMessage?: string
}) {
  const safeData = data.map((item, index) => ({
    ...item,
    key: item.key ?? `${item.label}-${index}`,
    value:
      Number.isFinite(item.value) && item.value > 0 ? item.value : 0,
    color:
      item.color ?? DEFAULT_DONUT_COLORS[index % DEFAULT_DONUT_COLORS.length],
  }))
  const total = safeData.reduce((sum, item) => sum + item.value, 0)

  if (safeData.length === 0 || total <= 0) {
    return <ChartEmpty message={emptyMessage} />
  }

  const visibleSegments = safeData.filter((item) => item.value > 0)
  const gap = visibleSegments.length > 1 ? 1.4 : 0
  let runningOffset = 0

  const segments = visibleSegments.map((item) => {
    const share = (item.value / total) * 100
    const arc = Math.max(share - gap, 0.4)
    const segment = {
      ...item,
      share,
      arc,
      offset: runningOffset,
    }

    runningOffset += share

    return segment
  })

  const centerText =
    typeof centerValue === "string"
      ? centerValue
      : (formatCenter ?? defaultFormatNumber)(centerValue ?? total)

  return (
    <div className="grid gap-5 sm:grid-cols-[minmax(0,10.5rem)_minmax(0,1fr)] sm:items-center">
      <div className="relative mx-auto w-full max-w-[10.5rem]">
        <svg
          viewBox="0 0 42 42"
          role="img"
          aria-label={ariaLabel}
          className="block w-full"
        >
          <circle
            cx="21"
            cy="21"
            r="15.9155"
            fill="none"
            stroke="var(--muted)"
            strokeWidth="5"
          />
          <g transform="rotate(-90 21 21)">
            {segments.map((segment) => (
              <circle
                key={segment.key}
                cx="21"
                cy="21"
                r="15.9155"
                fill="none"
                stroke={segment.color}
                strokeWidth="5"
                strokeDasharray={`${segment.arc} ${100 - segment.arc}`}
                strokeDashoffset={-segment.offset}
              />
            ))}
          </g>
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-display text-[1.65rem] leading-none font-semibold tabular-nums">
            {centerText}
          </span>
          <span className="mt-1 max-w-[6.5rem] text-[8.5px] leading-tight font-bold tracking-[0.12em] text-muted-foreground/80 uppercase">
            {centerLabel}
          </span>
        </div>
      </div>

      <ul className="min-w-0 space-y-2.5">
        {safeData.map((item) => {
          const percent = total > 0 ? Math.round((item.value / total) * 100) : 0

          return (
            <li
              key={item.key}
              className="flex items-center justify-between gap-3 text-[11px]"
            >
              <span className="flex min-w-0 items-center gap-2">
                <span
                  aria-hidden="true"
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="truncate font-medium text-foreground/90">
                  {item.label}
                </span>
              </span>
              <span className="shrink-0 tabular-nums text-muted-foreground">
                <span className="font-semibold text-foreground">
                  {formatValue(item.value)}
                </span>
                <span className="ml-1.5 text-[10px]">{percent}%</span>
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
