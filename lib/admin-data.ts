import { ObjectId } from "mongodb"

import { backendRequest, readBackendList } from "@/lib/backend"
import {
  buildMonthlyAmountSeries,
  buildMonthlyCountSeries,
} from "@/lib/chart-utils"
import { normalizeBooking } from "@/lib/customer-bookings"
import { normalizePayment } from "@/lib/customer-payments"
import type {
  AdminOverview,
  ApprovalStatus,
  BookingRecord,
  BookingStatus,
  DashboardUserRecord,
  PaymentRecord,
  ServiceRecord,
  TransactionSummary,
} from "@/lib/dashboard-types"
import { normalizeService } from "@/lib/public-services"
import { normalizeRole } from "@/lib/roles"

const SERVICE_STATUS_ORDER: Record<ServiceRecord["approvalStatus"], number> = {
  pending: 0,
  approved: 1,
  rejected: 2,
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

function getJoinedAt(record: Record<string, unknown>) {
  const createdAt = toIsoString(record.createdAt)

  if (createdAt) {
    return createdAt
  }

  if (record._id instanceof ObjectId) {
    return record._id.getTimestamp().toISOString()
  }

  const rawId = asString(record._id)

  if (/^[a-f\d]{24}$/i.test(rawId)) {
    return new ObjectId(rawId).getTimestamp().toISOString()
  }

  return toIsoString(record.updatedAt)
}

export function normalizeDashboardUser(
  raw: unknown
): DashboardUserRecord | null {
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

  return {
    id,
    name: asString(record.name, "HandiGo! member"),
    email: asString(record.email),
    image: asString(record.image),
    role: normalizeRole(asString(record.role)),
    phone: asString(record.phone),
    area: asString(record.area),
    bio: asString(record.bio),
    joinedAt: getJoinedAt(record),
  }
}

function newestFirst(a: string, b: string) {
  return (Date.parse(b) || 0) - (Date.parse(a) || 0)
}

/**
 * Load every Better Auth user for the admin users page through the Express
 * backend's safe-projection `GET /users` endpoint, normalize each row, and
 * sort by join date (newest first). A failed read returns an empty list so the
 * dashboard can still render.
 */
export async function getAllUsers(): Promise<DashboardUserRecord[]> {
  try {
    const result = await backendRequest<unknown>("/users", { auth: true })

    return readBackendList<unknown>(result)
      .map(normalizeDashboardUser)
      .filter((user): user is DashboardUserRecord => user !== null)
      .sort((a, b) => newestFirst(a.joinedAt, b.joinedAt))
  } catch (error) {
    console.error("Unable to load users for the admin dashboard", error)

    return []
  }
}

/**
 * Load every service for the admin review queue through the Express backend
 * (`GET /service`), regardless of approval state. Pending services sort first
 * so they surface at the top, then newest-first within each status. Returns an
 * empty list when the read fails.
 */
export async function getAllServices(): Promise<ServiceRecord[]> {
  try {
    const result = await backendRequest<unknown>("/service", { auth: true })

    return readBackendList<unknown>(result)
      .map(normalizeService)
      .filter((service): service is ServiceRecord => service !== null)
      .sort((a, b) => {
        const statusDifference =
          SERVICE_STATUS_ORDER[a.approvalStatus] -
          SERVICE_STATUS_ORDER[b.approvalStatus]

        if (statusDifference !== 0) {
          return statusDifference
        }

        return newestFirst(a.createdAt, b.createdAt)
      })
  } catch (error) {
    console.error("Unable to load services for the admin dashboard", error)

    return []
  }
}

/**
 * Load every booking for the admin bookings view through the Express backend
 * (`GET /bookings`). Rows are normalized and sorted newest-first, and a failed
 * read is treated as an empty list.
 */
export async function getAllBookings(): Promise<BookingRecord[]> {
  try {
    const result = await backendRequest<unknown>("/bookings", { auth: true })

    return readBackendList<unknown>(result)
      .map(normalizeBooking)
      .filter((booking): booking is BookingRecord => booking !== null)
      .sort((a, b) => newestFirst(a.createdAt, b.createdAt))
  } catch (error) {
    console.error("Unable to load bookings for the admin dashboard", error)

    return []
  }
}

/**
 * Load every payment row for the admin transactions view through the Express
 * backend (`GET /payments`) and compute total revenue. Rows are normalized
 * first so amounts are consistent, then summed and rounded to cents. A failed
 * read returns an empty list with zero revenue.
 */
export async function getAllPayments(): Promise<TransactionSummary> {
  try {
    const result = await backendRequest<unknown>("/payments", { auth: true })

    const payments = readBackendList<unknown>(result)
      .map(normalizePayment)
      .filter((payment): payment is PaymentRecord => payment !== null)
      .sort((a, b) => newestFirst(a.paidAt, b.paidAt))

    const totalRevenue =
      Math.round(
        payments.reduce(
          (sum, payment) =>
            sum + (Number.isFinite(payment.amount) ? payment.amount : 0),
          0
        ) * 100
      ) / 100

    return { payments, totalRevenue }
  } catch (error) {
    console.error("Unable to load payments for the admin dashboard", error)

    return { payments: [], totalRevenue: 0 }
  }
}

/**
 * Build the admin overview counters and chart series. Reuses the user,
 * service, booking and payment fetches above in parallel, then groups
 * bookings and services by status and builds six-month revenue/booking
 * series. Only the five newest pending services are kept for the preview
 * list.
 */
export async function getAdminOverview(): Promise<AdminOverview> {
  const [users, services, bookings, payments] = await Promise.all([
    getAllUsers(),
    getAllServices(),
    getAllBookings(),
    getAllPayments(),
  ])
  const pendingServices = services.filter(
    (service) => service.approvalStatus === "pending"
  )

  const bookingsByStatus: Record<BookingStatus, number> = {
    requested: 0,
    accepted: 0,
    "in-progress": 0,
    completed: 0,
    rejected: 0,
    cancelled: 0,
  }

  for (const booking of bookings) {
    bookingsByStatus[booking.status] += 1
  }

  const servicesByStatus: Record<ApprovalStatus, number> = {
    pending: 0,
    approved: 0,
    rejected: 0,
  }

  for (const service of services) {
    servicesByStatus[service.approvalStatus] += 1
  }

  const monthlyRevenue = buildMonthlyAmountSeries(
    payments.payments,
    (payment) => payment.paidAt || payment.createdAt,
    (payment) => payment.amount,
    6
  )
  const monthlyBookings = buildMonthlyCountSeries(
    bookings,
    (booking) => booking.createdAt,
    6
  )

  return {
    totalUsers: users.length,
    totalTechnicians: users.filter((user) => user.role === "technician").length,
    pendingServices: pendingServices.length,
    pendingServiceList: pendingServices.slice(0, 5),
    totalBookings: bookings.length,
    totalRevenue: payments.totalRevenue,
    bookingsByStatus,
    servicesByStatus,
    monthlyRevenue,
    monthlyBookings,
  }
}
