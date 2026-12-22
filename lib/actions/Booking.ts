"use server"

import { revalidatePath } from "next/cache"

import { backendRequest } from "@/lib/backend"
import { normalizeRole } from "@/lib/roles"
import { getServerSession } from "@/lib/session"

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

type BookingRequestResponse = {
  success?: boolean
  bookingId?: string
  id?: string
  message?: string
}

function isObjectIdString(value: string) {
  return /^[a-f\d]{24}$/i.test(value)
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
 * Create a repair request for the signed-in customer.
 *
 * The form is validated here (and again by the backend), then the Express
 * backend's `POST /bookings/request` endpoint loads the approved service,
 * checks for duplicate active requests, snapshots the service and technician
 * details, and inserts the booking. All affected dashboard paths are
 * revalidated afterwards.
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

    const result = await backendRequest<BookingRequestResponse>(
      "/bookings/request",
      {
        method: "POST",
        auth: true,
        body: {
          serviceId,
          customerId,
          customerName,
          customerEmail,
          phone,
          address,
          preferredDate,
          problemDescription,
        },
      }
    )

    if (!result.ok) {
      return {
        success: false,
        message:
          result.message || "Could not send your request. Please try again.",
      }
    }

    const bookingId =
      readText(result.data?.bookingId) || readText(result.data?.id) || "created"

    revalidatePath("/dashboard/customer")
    revalidatePath("/dashboard/customer/bookings")
    revalidatePath("/dashboard/technician")
    revalidatePath("/dashboard/technician/requests")
    revalidatePath("/dashboard/admin")
    revalidatePath("/dashboard/admin/bookings")

    return {
      success: true,
      bookingId,
      message: readText(result.data?.message) || "Repair request sent.",
    }
  } catch (error) {
    console.error("Unable to create booking request", error)

    return {
      success: false,
      message: "Could not send your request. Please try again.",
    }
  }
}
