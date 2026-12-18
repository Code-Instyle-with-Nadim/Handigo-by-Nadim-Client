import { backendRequest, readBackendList } from "@/lib/backend"
import {
  getAllBookings as fetchAllBookings,
  getAllPayments as fetchAllPayments,
  getAllServices as fetchAllServices,
  getAllUsers as fetchAllUsers,
  getAdminOverview as fetchAdminOverview,
  normalizeDashboardUser,
} from "@/lib/admin-data"
import { normalizeBooking } from "@/lib/customer-bookings"
import { normalizePayment } from "@/lib/customer-payments"
import type {
  AdminOverview,
  BookingRecord,
  CustomerOverview,
  DashboardUserRecord,
  PaymentRecord,
  ServiceRecord,
  TechnicianOverview,
  TransactionSummary,
} from "@/lib/dashboard-types"
import { normalizeService, getApprovedServices } from "@/lib/public-services"
import { normalizeRole } from "@/lib/roles"

export function mapService(raw: unknown): ServiceRecord {
  const service = normalizeService(raw)

  if (service) {
    return service
  }

  return {
    id: "",
    title: "Untitled service",
    category: "General",
    description: "",
    basePrice: 0,
    estimatedDuration: "",
    serviceMode: "home-visit",
    serviceArea: "",
    image: "",
    technicianId: "",
    technicianName: "",
    technicianEmail: "",
    approvalStatus: "pending",
    isAvailable: false,
    createdAt: "",
    updatedAt: "",
  }
}

export function mapBooking(raw: unknown): BookingRecord {
  const booking = normalizeBooking(raw)

  if (booking) {
    return booking
  }

  return {
    id: "",
    serviceId: "",
    serviceTitle: "Service",
    serviceImage: "",
    category: "General",
    basePrice: 0,
    finalAmount: null,
    customerId: "",
    customerName: "Customer",
    customerEmail: "",
    customerPhone: "",
    customerAddress: "",
    technicianId: "",
    technicianName: "HandiGo! technician",
    technicianEmail: "",
    preferredDate: "",
    problemDescription: "",
    status: "requested",
    paymentStatus: "unpaid",
    createdAt: "",
    updatedAt: "",
  }
}

export function mapPayment(raw: unknown): PaymentRecord {
  const payment = normalizePayment(raw)

  if (payment) {
    return payment
  }

  return {
    id: "",
    bookingId: "",
    customerId: "",
    customerName: "Customer",
    customerEmail: "",
    technicianId: "",
    technicianName: "HandiGo! technician",
    technicianEmail: "",
    serviceId: "",
    serviceTitle: "Service",
    amount: 0,
    transactionId: "",
    paidAt: "",
    createdAt: "",
  }
}

export function mapUser(raw: unknown): DashboardUserRecord {
  const user = normalizeDashboardUser(raw)

  if (user) {
    return user
  }

  return {
    id: "",
    name: "HandiGo! member",
    email: "",
    image: "",
    role: normalizeRole("customer"),
    phone: "",
    area: "",
    bio: "",
    joinedAt: "",
  }
}

async function fetchBookings(query: {
  customerId?: string
  customerEmail?: string
  technicianId?: string
  technicianEmail?: string
}): Promise<BookingRecord[]> {
  try {
    const result = await backendRequest<unknown>("/bookings", { query })

    return readBackendList<unknown>(result)
      .map(normalizeBooking)
      .filter((booking): booking is BookingRecord => booking !== null)
      .sort(
        (a, b) =>
          (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0)
      )
  } catch (error) {
    console.error("Unable to load bookings", error)

    return []
  }
}

async function fetchServices(query: {
  technicianId?: string
  technicianEmail?: string
}): Promise<ServiceRecord[]> {
  try {
    const result = await backendRequest<unknown>("/service", { query })

    return readBackendList<unknown>(result)
      .map(normalizeService)
      .filter((service): service is ServiceRecord => service !== null)
      .sort(
        (a, b) =>
          (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0)
      )
  } catch (error) {
    console.error("Unable to load services", error)

    return []
  }
}

export async function getCustomerOverview(
  customerId: string,
  customerEmail: string
): Promise<CustomerOverview> {
  const bookings = await fetchBookings({ customerId, customerEmail })

  return {
    totalRequests: bookings.length,
    activeJobs: bookings.filter((booking) =>
      ["requested", "accepted", "in-progress"].includes(booking.status)
    ).length,
    completedJobs: bookings.filter(
      (booking) => booking.status === "completed"
    ).length,
    recentBookings: bookings.slice(0, 4),
  }
}

export async function getCustomerBookings(
  customerId: string,
  customerEmail: string
): Promise<BookingRecord[]> {
  return fetchBookings({ customerId, customerEmail })
}

export async function getCustomerPayments(
  customerId: string,
  customerEmail: string
): Promise<PaymentRecord[]> {
  try {
    const result = await backendRequest<unknown>("/payments", {
      query: { customerId, customerEmail },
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
    console.error("Unable to load payments", error)

    return []
  }
}

export async function getTechnicianOverview(
  technicianEmail: string,
  technicianId: string
): Promise<TechnicianOverview> {
  const [services, bookings] = await Promise.all([
    fetchServices({ technicianEmail, technicianId }),
    fetchBookings({ technicianEmail, technicianId }),
  ])
  const requested = bookings.filter(
    (booking) => booking.status === "requested"
  )

  return {
    totalServices: services.length,
    approvedServices: services.filter(
      (service) => service.approvalStatus === "approved"
    ).length,
    pendingRequests: requested.length,
    recentRequests: requested.slice(0, 4),
  }
}

export async function getTechnicianServices(
  technicianEmail: string,
  technicianId: string
): Promise<ServiceRecord[]> {
  return fetchServices({ technicianEmail, technicianId })
}

export async function getTechnicianBookings(
  technicianEmail: string,
  technicianId: string
): Promise<BookingRecord[]> {
  return fetchBookings({ technicianEmail, technicianId })
}

export async function getAdminOverview(): Promise<AdminOverview> {
  return fetchAdminOverview()
}

export async function getAdminUsers(): Promise<DashboardUserRecord[]> {
  return fetchAllUsers()
}

export async function getAdminServices(): Promise<ServiceRecord[]> {
  return fetchAllServices()
}

export async function getAdminBookings(): Promise<BookingRecord[]> {
  return fetchAllBookings()
}

export async function getAdminTransactions(): Promise<TransactionSummary> {
  return fetchAllPayments()
}

/**
 * Public listings only ever expose approved services that the technician has
 * left available.
 */
export async function getPublicServices(): Promise<ServiceRecord[]> {
  return getApprovedServices("")
}
