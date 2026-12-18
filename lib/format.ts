const priceFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
})

const dateTimeFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
})

function parseDate(value: unknown) {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value
  }

  if (typeof value === "string" && value.trim()) {
    const date = new Date(value)

    return Number.isNaN(date.getTime()) ? null : date
  }

  return null
}

export function formatPrice(value: number) {
  return priceFormatter.format(Number.isFinite(value) ? value : 0)
}

export function formatCurrency(value: number) {
  return formatPrice(value)
}

export function formatDate(value: string | Date | null | undefined) {
  const date = parseDate(value)

  if (!date) {
    return "Not recorded"
  }

  return dateFormatter.format(date)
}

export function formatDateTime(value: string | Date | null | undefined) {
  const date = parseDate(value)

  if (!date) {
    return "Not recorded"
  }

  return dateTimeFormatter.format(date)
}

export function getInitials(
  name: string | null | undefined,
  fallback?: string | null
) {
  const source =
    (name ?? "").trim() || (fallback ?? "").trim() || "HG"
  const parts = source.split(/\s+/).filter(Boolean)

  if (parts.length > 1) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }

  return source.slice(0, 2).toUpperCase()
}
