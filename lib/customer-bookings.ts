import { ObjectId } from "mongodb"

import {
  backendRequest,
  readBackendList,
  unwrapBackendData,
} from "@/lib/backend"
import type {
  BookingRecord,
  BookingStatus,
  PaymentStatus,
} from "@/lib/dashboard-types"

const BOOKING_STATUSES: BookingStatus[] = [
  "requested",
  "accepted",
  "in-progress",
  "completed",
  "rejected",
  "cancelled",
]

export type BookingSessionUser = {
  id: string
  email?: string | null
  name?: string | null
}

function asString(value: unknown, fallback = "") {
  if (typeof value === "string") {
    return value
  }

  if (value instanceof ObjectId) {
    return value.toHexString()
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return String(value)
  }

  return fallback
}

function asNumber(value: unknown, fallback = 0) {
  const number = Number(value)

  return Number.isFinite(number) ? number : fallback
}

function toIsoString(value: unknown) {
  if (value instanceof Date) {
    return value.toISOString()
  }

  if (typeof value === "string" && value) {
    const time = Date.parse(value)

    return Number.isNaN(time) ? value : new Date(time).toISOString()
  }

  return ""
}

function normalizeDateOnly(value: unknown) {
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10)
  }

  const raw = asString(value)
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(raw)

  return match ? match[1] : raw
}

function normalizeStatus(value: unknown): BookingStatus {
  const raw = asString(value)
    .toLowerCase()
    .replace(/[_\s]+/g, "-")

  return (BOOKING_STATUSES as readonly string[]).includes(raw)
    ? (raw as BookingStatus)
    : "requested"
}

function normalizePaymentStatus(value: unknown): PaymentStatus {
  return asString(value).toLowerCase() === "paid" ? "paid" : "unpaid"
}

/**
 * Convert a raw booking document from the Express backend into the
 * `BookingRecord` the dashboard renders. The backend and MongoDB may return
 * `_id`, `customerId` and dates in slightly different shapes, so this is the
 * single place that smooths those differences out. Returns null when the
 * document has no usable id; every other field falls back to a safe display
 * default.
 */
export function normalizeBooking(raw: unknown): BookingRecord | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return null
  }

  const record = raw as Record<string, unknown>
  const id =
    record._id instanceof ObjectId
      ? record._id.toHexString()
      : asString(record._id) || asString(record.id)

  if (!id) {
    return null
  }

  const rawFinalAmount = record.finalAmount
  const finalAmount =
    rawFinalAmount === null ||
    rawFinalAmount === undefined ||
    rawFinalAmount === ""
      ? null
      : asNumber(rawFinalAmount, Number.NaN)

  return {
    id,
    serviceId: asString(record.serviceId),
    serviceTitle: asString(record.serviceTitle, "Service"),
    serviceImage: asString(record.serviceImage) || asString(record.image),
    category: asString(record.category, "General"),
    basePrice: asNumber(record.basePrice),
    finalAmount:
      finalAmount !== null && Number.isFinite(finalAmount) ? finalAmount : null,
    customerId: asString(record.customerId),
    customerName: asString(record.customerName, "Customer"),
    customerEmail: asString(record.customerEmail),
    customerPhone: asString(record.customerPhone),
    customerAddress: asString(record.customerAddress),
    technicianId: asString(record.technicianId),
    technicianName: asString(record.technicianName, "HandiGo! technician"),
    technicianEmail: asString(record.technicianEmail),
    preferredDate: normalizeDateOnly(record.preferredDate),
    problemDescription: asString(record.problemDescription),
    status: normalizeStatus(record.status),
    paymentStatus: normalizePaymentStatus(record.paymentStatus),
    createdAt: toIsoString(record.createdAt),
    updatedAt: toIsoString(record.updatedAt),
  }
}

/**
 * Load every booking that belongs to the signed-in customer through the
 * Express backend's scoped `GET /bookings` endpoint. Rows are normalized and
 * sorted newest-first; a failed read is logged and treated as an empty list so
 * the page can still render.
 */
export async function getCustomerBookings(
  user: BookingSessionUser
): Promise<BookingRecord[]> {
  try {
    const result = await backendRequest<unknown>("/bookings", {
      auth: true,
      query: {
        customerId: user.id,
        customerEmail: user.email,
      },
    })

    return readBackendList<unknown>(result)
      .map(normalizeBooking)
      .filter((booking): booking is BookingRecord => booking !== null)
      .sort(
        (a, b) =>
          (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0)
      )
  } catch (error) {
    console.error("Unable to load customer bookings", error)

    return []
  }
}

/**
 * Load one booking by id, but only when it belongs to the signed-in customer.
 * The backend verifies ownership inside `GET /bookings/:id`, so a customer can
 * never pay for (or even read) someone else's booking. Returns null when the
 * id is malformed, the document is missing, ownership does not match, or the
 * backend request fails.
 */
export async function getCustomerBookingById(
  id: string,
  user: BookingSessionUser
): Promise<BookingRecord | null> {
  const targetId = id?.trim() ?? ""

  if (!targetId) {
    return null
  }

  try {
    const result = await backendRequest<unknown>(
      `/bookings/${encodeURIComponent(targetId)}`,
      {
        auth: true,
        query: {
          customerId: user.id,
          customerEmail: user.email,
        },
      }
    )

    if (!result.ok) {
      return null
    }

    return normalizeBooking(unwrapBackendData<unknown>(result.data))
  } catch (error) {
    console.error("Unable to load customer booking", error)

    return null
  }
}
