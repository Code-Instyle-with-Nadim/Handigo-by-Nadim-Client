/**
 * Small, dependency-free helpers for the dashboard charts. Everything
 * aggregates into UTC calendar months so server rendering is deterministic and
 * does not shift a payment into another month because of the server timezone.
 */

export type MonthlyPoint = {
  /** Stable `YYYY-MM` key. */
  key: string
  /** Short month label, e.g. `Jul`. */
  label: string
  /** Month and year label, e.g. `Jul 2026`. */
  fullLabel: string
  count: number
  amount: number
}

const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const

function parseChartDate(value: unknown): Date | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value
  }

  if (typeof value === "string" && value.trim()) {
    const date = new Date(value)

    return Number.isNaN(date.getTime()) ? null : date
  }

  return null
}

function monthKey(date: Date) {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(
    2,
    "0"
  )}`
}

/**
 * Build an ordered, zero-filled list of the most recent calendar months,
 * ending with the current month.
 */
export function buildRecentMonths(count = 6, now = new Date()): MonthlyPoint[] {
  const safeCount = Math.max(1, Math.floor(count))
  const year = now.getUTCFullYear()
  const month = now.getUTCMonth()

  return Array.from({ length: safeCount }, (_, index) => {
    const date = new Date(Date.UTC(year, month - (safeCount - 1 - index), 1))

    return {
      key: monthKey(date),
      label: MONTH_LABELS[date.getUTCMonth()],
      fullLabel: `${MONTH_LABELS[date.getUTCMonth()]} ${date.getUTCFullYear()}`,
      count: 0,
      amount: 0,
    }
  })
}

function accumulateMonthly<T>(
  items: readonly T[],
  getDate: (item: T) => string | Date | null | undefined,
  getValue: (item: T) => number,
  months: number,
  now: Date
): MonthlyPoint[] {
  const points = buildRecentMonths(months, now)
  const indexByKey = new Map(points.map((point, index) => [point.key, index]))

  for (const item of items) {
    const date = parseChartDate(getDate(item))

    if (!date) {
      continue
    }

    const index = indexByKey.get(monthKey(date))

    if (index === undefined) {
      continue
    }

    const rawValue = Number(getValue(item))
    const value = Number.isFinite(rawValue) ? rawValue : 0

    points[index].count += 1
    points[index].amount += value
  }

  for (const point of points) {
    point.amount = Math.round(point.amount * 100) / 100
  }

  return points
}

/**
 * Count items per month over the last `months` calendar months. Read
 * `point.count` for the grouped total.
 */
export function buildMonthlyCountSeries<T>(
  items: readonly T[],
  getDate: (item: T) => string | Date | null | undefined,
  months = 6,
  now = new Date()
): MonthlyPoint[] {
  return accumulateMonthly(items, getDate, () => 1, months, now)
}

/**
 * Sum a numeric amount per month over the last `months` calendar months. Read
 * `point.amount` for the grouped total.
 */
export function buildMonthlyAmountSeries<T>(
  items: readonly T[],
  getDate: (item: T) => string | Date | null | undefined,
  getAmount: (item: T) => number,
  months = 6,
  now = new Date()
): MonthlyPoint[] {
  return accumulateMonthly(items, getDate, getAmount, months, now)
}
