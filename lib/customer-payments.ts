import { ObjectId } from "mongodb"

import {
  backendRequest,
  readBackendList,
  unwrapBackendData,
} from "@/lib/backend"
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

/**
 * Convert a raw payment document from the Express backend into the dashboard's
 * `PaymentRecord`. Payments are written by the backend's Stripe verification
 * endpoint (and older code paths), so field names and date types vary; this
 * normalizes the transaction id, picks the first available payment date, and
 * returns null when there is no usable id.
 */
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

/**
 * Load the receipt tied to a Stripe Checkout Session through the scoped
 * `GET /payments/session/:sessionId` endpoint. The payment is only stored by
 * the Stripe webhook, so this returns null while confirmation is still in
 * flight (or when the session belongs to another account).
 */
export async function getPaymentByCheckoutSession(
  sessionId: string
): Promise<PaymentRecord | null> {
  const id = sessionId.trim()

  if (!id) {
    return null
  }

  try {
    const result = await backendRequest<unknown>(
      `/payments/session/${encodeURIComponent(id)}`,
      { auth: true }
    )

    if (!result.ok) {
      return null
    }

    return normalizePayment(unwrapBackendData<unknown>(result.data))
  } catch (error) {
    console.error("Unable to load payment for checkout session", error)

    return null
  }
}

/**
 * Load the signed-in customer's payment history through the Express backend's
 * scoped `GET /payments` endpoint. Rows are normalized, sorted by payment date
 * (newest first), and any failure returns an empty list so the payments page
 * still renders.
 */
export async function getCustomerPayments(
  user: BookingSessionUser
): Promise<PaymentRecord[]> {
  try {
    const result = await backendRequest<unknown>("/payments", {
      auth: true,
      query: {
        customerId: user.id,
        customerEmail: user.email,
      },
    })

    return readBackendList<unknown>(result)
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
