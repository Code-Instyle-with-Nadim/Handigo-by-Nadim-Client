import { ObjectId, type Document, type Filter } from "mongodb"

import {
  bookingsCollection,
  buildIdFilter,
  isObjectIdString,
} from "@/lib/collections"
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

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

/**
 * Convert a raw MongoDB booking document into the `BookingRecord` the dashboard
 * renders. The Express backend and this app may write `_id`, `customerId` and
 * dates as either ObjectIds or strings, so this is the single place that smooths
 * those differences out. Returns null when the document has no usable id; every
 * other field falls back to a safe display default.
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
 * Scope every booking query to the signed-in customer. Bookings written by the
 * Express backend use the same MongoDB database, but that backend's
 * `GET /bookings` returns every customer's records. Querying the collection
 * directly lets us keep the filter server-side and never expose other people's
 * bookings to the page.
 */
export function customerOwnershipFilter(
  user: BookingSessionUser
): Filter<Document> {
  const customerId = user.id?.trim() ?? ""
  const email = user.email?.trim().toLowerCase() ?? ""
  const clauses: Filter<Document>[] = []

  if (customerId) {
    // The backend may store the owner as a hex string or as a real ObjectId.
    clauses.push({ customerId })

    if (isObjectIdString(customerId)) {
      clauses.push({ customerId: new ObjectId(customerId) })
    }
  }

  if (email) {
    // Older bookings only recorded the customer's email, so match it too.
    clauses.push({
      customerEmail: {
        $regex: `^${escapeRegExp(email)}$`,
        $options: "i",
      },
    })
  }

  // No usable identity means "match nothing" rather than "match everything".
  return (
    clauses.length > 0 ? { $or: clauses } : { _id: { $in: [] } }
  ) as Filter<Document>
}

/**
 * Load every booking that belongs to the signed-in customer.
 *
 * Data comes straight from the `bookings` MongoDB collection, not from the
 * backend's `GET /bookings` endpoint (that endpoint returns every customer's
 * records). The ownership filter runs inside the query, normalized rows are
 * sorted newest-first, and a database failure is logged and treated as an empty
 * list so the page can still render.
 */
export async function getCustomerBookings(
  user: BookingSessionUser
): Promise<BookingRecord[]> {
  try {
    const raw = await bookingsCollection
      .find(customerOwnershipFilter(user))
      .toArray()

    return raw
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
 * Checkout uses this so a customer can never pay for (or even read) someone
 * else's booking. Returns null when the id is malformed, the document is
 * missing, ownership does not match, or the database read fails.
 */
export async function getCustomerBookingById(
  id: string,
  user: BookingSessionUser
): Promise<BookingRecord | null> {
  if (!id) {
    return null
  }

  try {
    const raw = await bookingsCollection.findOne({
      $and: [buildIdFilter(id), customerOwnershipFilter(user)],
    })

    return raw ? normalizeBooking(raw) : null
  } catch (error) {
    console.error("Unable to load customer booking", error)

    return null
  }
}
