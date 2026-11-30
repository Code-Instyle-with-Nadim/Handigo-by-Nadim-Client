import { ObjectId, type Document, type Filter } from "mongodb"

import { isObjectIdString, paymentsCollection } from "@/lib/collections"
import type { BookingSessionUser } from "@/lib/customer-bookings"
import type { PaymentRecord } from "@/lib/dashboard-types"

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

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

/**
 * Payments are written with the booking's customer id and email. Match both
 * shapes the backend may produce so a customer only ever sees their own
 * receipts, even though the payments collection is shared.
 */
export function paymentOwnershipFilter(
  user: BookingSessionUser
): Filter<Document> {
  const customerId = user.id?.trim() ?? ""
  const email = user.email?.trim().toLowerCase() ?? ""
  const clauses: Filter<Document>[] = []

  if (customerId) {
    clauses.push({ customerId })

    if (isObjectIdString(customerId)) {
      clauses.push({ customerId: new ObjectId(customerId) })
    }
  }

  if (email) {
    clauses.push({
      customerEmail: {
        $regex: `^${escapeRegExp(email)}$`,
        $options: "i",
      },
    })
  }

  return (
    clauses.length > 0 ? { $or: clauses } : { _id: { $in: [] } }
  ) as Filter<Document>
}

export function normalizePayment(raw: unknown): PaymentRecord | null {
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

  const paidAt =
    toIsoString(record.paidAt) ||
    toIsoString(record.paymentDate) ||
    toIsoString(record.createdAt)

  return {
    id,
    bookingId: asString(record.bookingId),
    customerId: asString(record.customerId),
    customerName: asString(record.customerName, "Customer"),
    customerEmail: asString(record.customerEmail),
    technicianId: asString(record.technicianId),
    technicianName: asString(record.technicianName, "HandiGo! technician"),
    technicianEmail: asString(record.technicianEmail),
    serviceId: asString(record.serviceId),
    serviceTitle: asString(record.serviceTitle, "Service"),
    amount: asNumber(record.amount),
    transactionId:
      asString(record.transactionId) ||
      asString(record.paymentIntentId) ||
      asString(record.stripeSessionId),
    paidAt,
    createdAt: toIsoString(record.createdAt) || paidAt,
  }
}

export async function getCustomerPayments(
  user: BookingSessionUser
): Promise<PaymentRecord[]> {
  try {
    const raw = await paymentsCollection
      .find(paymentOwnershipFilter(user))
      .toArray()

    return raw
      .map(normalizePayment)
      .filter((payment): payment is PaymentRecord => payment !== null)
      .sort(
        (a, b) =>
          (Date.parse(b.paidAt) || 0) - (Date.parse(a.paidAt) || 0) ||
          (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0)
      )
  } catch (error) {
    console.error("Unable to load customer payments", error)

    return []
  }
}
