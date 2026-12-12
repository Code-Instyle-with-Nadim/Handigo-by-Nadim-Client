"use server"

import { revalidatePath } from "next/cache"
import { ObjectId } from "mongodb"

import { db } from "@/lib/mongodb"
import {
  getPublicServiceById,
  getTechnicianSummary,
} from "@/lib/public-services"
import { normalizeRole } from "@/lib/roles"
import { getServerSession } from "@/lib/session"

const ACTIVE_BOOKING_STATUSES = [
  "requested",
  "accepted",
  "in-progress",
] as const

const DUPLICATE_REQUEST_MESSAGE =
  "You already have an active request for this service"

export type CreateBookingRequestInput = {
  serviceId: string
  phone: string
  address: string
  preferredDate: string
  problemDescription: string
}

export type CreateBookingRequestResult =
  | { success: true; bookingId: string; message: string }
  | { success: false; message: string }

function isObjectIdString(value: string) {
  return /^[a-f\d]{24}$/i.test(value)
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

function parseDateInput(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null
  }

  const [year, month, day] = value.split("-").map(Number)
  const date = new Date(year, month - 1, day)

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null
  }

  return date
}

function getTodayStart() {
  const now = new Date()

  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

function readText(value: unknown) {
  return typeof value === "string" ? value.trim() : ""
}

/**
 * Persist a new booking and return its id.
 *
 * Primary path: POST the payload to the Express backend's `/bookings` endpoint
 * (`MONGODB_BACKEND_URI`), the canonical writer for booking records. The
 * response shape varies, so the id is read from `result.insertedId`,
 * `insertedId`, `result._id`, etc., defaulting to "created". If the backend is
 * unset, rejects the request or cannot be reached, the same document is
 * inserted directly into MongoDB so customers can still book.
 */
async function insertBooking(booking: Record<string, unknown>) {
  const baseUrl = process.env.MONGODB_BACKEND_URI?.trim()

  if (baseUrl) {
    try {
      const response = await fetch(`${baseUrl}/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(booking),
      })

      if (response.ok) {
        const data = (await response.json().catch(() => null)) as Record<
          string,
          unknown
        > | null
        const result =
          data?.result && typeof data.result === "object"
            ? (data.result as Record<string, unknown>)
            : null

        return (
          readText(result?.insertedId) ||
          readText(data?.insertedId) ||
          readText(result?._id) ||
          readText(data?._id) ||
          readText(result?.id) ||
          readText(data?.id) ||
          "created"
        )
      }

      console.error(
        "Booking backend rejected the request with status",
        response.status
      )
    } catch (error) {
      console.error(
        "Booking backend unavailable; inserting directly into MongoDB",
        error
      )
    }
  }

  // Backend missing, unreachable or rejected the write: insert the same
  // document straight into the shared MongoDB collection.
  const result = await db.collection("bookings").insertOne(booking)

  return result.insertedId.toString()
}

/**
 * Create a repair request for the signed-in customer.
 *
 * Flow: verify the Better Auth session and customer role, validate the form
 * values, load the approved service and its technician from MongoDB, reject a
 * duplicate active request for the same service, snapshot the service and
 * customer details into a booking document, and insert it through
 * `insertBooking`. All affected dashboard paths are revalidated afterwards.
 */
export async function createBookingRequest(
  input: CreateBookingRequestInput
): Promise<CreateBookingRequestResult> {
  try {
    const session = await getServerSession()
    const user = session?.user

    if (!user) {
      return {
        success: false,
        message: "Please sign in as a customer to request a repair.",
      }
    }

    if (normalizeRole(user.role) !== "customer") {
      return {
        success: false,
        message: "Only customers can request a repair.",
      }
    }

    const customerId = readText(user.id)
    const customerEmail = readText(user.email).toLowerCase()
    const customerName = readText(user.name) || "Customer"

    if (!customerId || !customerEmail) {
      return {
        success: false,
        message:
          "Your account is missing an email address. Please update your profile and try again.",
      }
    }

    const payload = (input ?? {}) as Partial<CreateBookingRequestInput>
    const serviceId = readText(payload.serviceId)
    const phone = readText(payload.phone)
    const address = readText(payload.address)
    const preferredDate = readText(payload.preferredDate)
    const problemDescription = readText(payload.problemDescription)

    if (!isObjectIdString(serviceId)) {
      return { success: false, message: "That service could not be found." }
    }

    const phoneDigits = phone.replace(/\D/g, "")

    if (
      !/^[+\d][\d\s().-]{5,19}$/.test(phone) ||
      phoneDigits.length < 7 ||
      phoneDigits.length > 15
    ) {
      return {
        success: false,
        message: "Please enter a valid phone number.",
      }
    }

    if (address.length < 5) {
      return {
        success: false,
        message: "Please enter the full address for the visit.",
      }
    }

    if (address.length > 200) {
      return {
        success: false,
        message: "Keep the address under 200 characters.",
      }
    }

    const date = parseDateInput(preferredDate)

    if (!date) {
      return {
        success: false,
        message: "Please choose a valid preferred date.",
      }
    }

    if (date < getTodayStart()) {
      return {
        success: false,
        message: "Preferred date must be today or later.",
      }
    }

    if (problemDescription.length < 20) {
      return {
        success: false,
        message: "Describe the problem in at least 20 characters.",
      }
    }

    if (problemDescription.length > 1000) {
      return {
        success: false,
        message: "Keep the problem description under 1000 characters.",
      }
    }

    const service = await getPublicServiceById(serviceId)

    // The listing must still be approved and available at request time.
    if (!service) {
      return {
        success: false,
        message: "This service is no longer available.",
      }
    }

    const technician = await getTechnicianSummary(service)
    const customerIds: (string | ObjectId)[] = [customerId]

    if (isObjectIdString(customerId)) {
      customerIds.push(new ObjectId(customerId))
    }

    const serviceIds: (string | ObjectId)[] = [service.id]

    if (isObjectIdString(service.id)) {
      serviceIds.push(new ObjectId(service.id))
    }

    const activeRequest = await db.collection("bookings").findOne({
      serviceId: { $in: serviceIds },
      status: { $in: [...ACTIVE_BOOKING_STATUSES] },
      $or: [
        { customerId: { $in: customerIds } },
        {
          customerEmail: {
            $regex: `^${escapeRegExp(customerEmail)}$`,
            $options: "i",
          },
        },
      ],
    })

    // One active request per customer/service pair prevents duplicate jobs.
    if (activeRequest) {
      return { success: false, message: DUPLICATE_REQUEST_MESSAGE }
    }

    const now = new Date()

    // Snapshot display fields so the booking still renders if the service or
    // technician profile changes later.
    const bookingData = {
      serviceId: service.id,
      serviceTitle: service.title,
      serviceImage: service.image,
      category: service.category,
      basePrice: service.basePrice,
      finalAmount: null,
      customerId,
      customerName,
      customerEmail,
      customerPhone: phone,
      customerAddress: address,
      technicianId: technician.id || service.technicianId,
      technicianName:
        technician.name || service.technicianName || "HandiGo! technician",
      technicianEmail: technician.email || service.technicianEmail,
      preferredDate,
      problemDescription,
      status: "requested",
      paymentStatus: "unpaid",
      createdAt: now,
      updatedAt: now,
    }

    const bookingId = await insertBooking(bookingData)

    revalidatePath("/dashboard/customer")
    revalidatePath("/dashboard/customer/bookings")
    revalidatePath("/dashboard/technician")
    revalidatePath("/dashboard/technician/requests")
    revalidatePath("/dashboard/admin")
    revalidatePath("/dashboard/admin/bookings")

    return {
      success: true,
      bookingId,
      message: "Repair request sent.",
    }
  } catch (error) {
    console.error("Unable to create booking request", error)

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: number }).code === 11000
    ) {
      return { success: false, message: DUPLICATE_REQUEST_MESSAGE }
    }

    return {
      success: false,
      message: "Could not send your request. Please try again.",
    }
  }
}
