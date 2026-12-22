"use server"

import { revalidatePath } from "next/cache"

import { backendRequest } from "@/lib/backend"
import { getAppOrigin } from "@/lib/request-origin"
import { normalizeRole } from "@/lib/roles"
import { getServerSession } from "@/lib/session"

type ActionResult =
  { success: true; message: string } | { success: false; message: string }

type CheckoutResult =
  { success: true; url: string } | { success: false; message: string }

type CheckoutResponse = {
  success?: boolean
  url?: string
  message?: string
}

function readText(value: unknown) {
  return typeof value === "string" ? value.trim() : ""
}

function isValidBookingId(value: string) {
  return /^[a-f\d]{24}$/i.test(value)
}

/**
 * Gate customer actions on a real Better Auth session with the customer role.
 * Returns a typed failure message instead of throwing so each action can answer
 * with `{ success: false }` directly.
 */
async function requireCustomer() {
  const session = await getServerSession()
  const user = session?.user

  if (!user) {
    return {
      ok: false as const,
      message: "Please sign in as a customer to manage your bookings.",
    }
  }

  if (normalizeRole(user.role) !== "customer") {
    return {
      ok: false as const,
      message: "Only customers can manage their own bookings.",
    }
  }

  return { ok: true as const, user }
}

/**
 * Cancel a booking owned by the signed-in customer through the Express
 * backend's atomic `POST /bookings/:id/cancel` endpoint. The backend updates
 * only when the booking belongs to this customer and is still `requested`, so
 * customers cannot cancel someone else's booking or a job that already moved
 * on. Every affected dashboard path is revalidated on success.
 */
export async function cancelBookingRequest(
  bookingId: string
): Promise<ActionResult> {
  try {
    const auth = await requireCustomer()

    if (!auth.ok) {
      return { success: false, message: auth.message }
    }

    const id = readText(bookingId)

    if (!isValidBookingId(id)) {
      return { success: false, message: "That booking could not be found." }
    }

    const result = await backendRequest<{ message?: string }>(
      `/bookings/${encodeURIComponent(id)}/cancel`,
      {
        method: "POST",
        auth: true,
        body: {
          customerId: readText(auth.user.id),
          customerEmail: readText(auth.user.email).toLowerCase(),
        },
      }
    )

    if (!result.ok) {
      return {
        success: false,
        message:
          result.message ||
          "Could not cancel this request. Please try again.",
      }
    }

    revalidatePath("/dashboard/customer")
    revalidatePath("/dashboard/customer/bookings")
    revalidatePath("/dashboard/technician")
    revalidatePath("/dashboard/technician/requests")
    revalidatePath("/dashboard/admin")
    revalidatePath("/dashboard/admin/bookings")

    return {
      success: true,
      message: readText(result.data?.message) || "Repair request cancelled.",
    }
  } catch (error) {
    console.error("Unable to cancel booking request", error)

    return {
      success: false,
      message: "Could not cancel this request. Please try again.",
    }
  }
}

/**
 * Start a Stripe Checkout session for a completed, unpaid booking.
 *
 * The Express backend's `POST /payments/checkout` endpoint re-reads the booking
 * with ownership scoped to this customer, checks its status and payable amount,
 * then creates the Stripe Checkout session. Stripe's webhook confirms payment
 * server-to-server, writes the `payments` row and marks the booking paid; the
 * browser redirect is only used for the `/payment/success` and `/payment/cancel`
 * confirmation pages.
 */
export async function createBookingCheckout(
  bookingId: string
): Promise<CheckoutResult> {
  try {
    const auth = await requireCustomer()

    if (!auth.ok) {
      return { success: false, message: auth.message }
    }

    const id = readText(bookingId)

    if (!isValidBookingId(id)) {
      return { success: false, message: "That booking could not be found." }
    }

    const origin = await getAppOrigin()
    const result = await backendRequest<CheckoutResponse>("/payments/checkout", {
      method: "POST",
      auth: true,
      body: {
        bookingId: id,
        customerId: readText(auth.user.id),
        customerEmail: readText(auth.user.email).toLowerCase(),
        origin,
      },
    })

    if (!result.ok) {
      if (
        result.status === 503 ||
        result.message.includes("Stripe is not configured")
      ) {
        return {
          success: false,
          message:
            "Online payments are not configured yet. Please contact HandiGo! support.",
        }
      }

      return {
        success: false,
        message: result.message || "Could not start the payment. Please try again.",
      }
    }

    const url = readText(result.data?.url)

    if (!url) {
      return {
        success: false,
        message: "Stripe did not return a checkout link. Please try again.",
      }
    }

    return { success: true, url }
  } catch (error) {
    console.error("Unable to start Stripe checkout", error)

    return {
      success: false,
      message: "Could not start the payment. Please try again.",
    }
  }
}
