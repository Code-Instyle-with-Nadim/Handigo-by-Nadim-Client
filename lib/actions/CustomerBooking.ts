"use server"

import { revalidatePath } from "next/cache"
import { headers } from "next/headers"

import { bookingsCollection, buildIdFilter } from "@/lib/collections"
import {
  customerOwnershipFilter,
  getCustomerBookingById,
} from "@/lib/customer-bookings"
import { normalizeRole } from "@/lib/roles"
import { getServerSession } from "@/lib/session"
import { getStripe } from "@/lib/stripe"

type ActionResult =
  { success: true; message: string } | { success: false; message: string }

type CheckoutResult =
  { success: true; url: string } | { success: false; message: string }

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
 * Reconstruct the public origin used for Stripe's success/cancel redirects.
 * Prefers the forwarded host headers (correct behind Vercel/proxies), then the
 * configured auth URL, then localhost.
 */
async function getAppOrigin() {
  const headerStore = await headers()
  const host = (headerStore.get("x-forwarded-host") ?? headerStore.get("host"))
    ?.split(",")[0]
    ?.trim()

  if (host) {
    const forwardedProtocol = headerStore.get("x-forwarded-proto")
    const protocol =
      forwardedProtocol?.split(",")[0]?.trim() ||
      (host.startsWith("localhost") || host.startsWith("127.")
        ? "http"
        : "https")

    return `${protocol}://${host}`
  }

  const configuredOrigin =
    process.env.NEXT_PUBLIC_BETTER_AUTH_URL ?? process.env.BETTER_AUTH_URL

  return (configuredOrigin || "http://localhost:3000").replace(/\/$/, "")
}

/**
 * Cancel a booking owned by the signed-in customer.
 *
 * The update is one atomic MongoDB write filtered by booking id, customer
 * ownership and `status: "requested"`, so customers cannot cancel someone
 * else's booking or a job that already moved on. A zero match count means the
 * status changed in another tab; every affected dashboard path is revalidated
 * on success.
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

    const result = await bookingsCollection.updateOne(
      {
        $and: [
          buildIdFilter(id),
          customerOwnershipFilter(auth.user),
          { status: "requested" },
        ],
      },
      {
        $set: {
          status: "cancelled",
          updatedAt: new Date(),
        },
      }
    )

    if (result.matchedCount === 0) {
      return {
        success: false,
        message:
          "This request is no longer available to cancel. Refresh the page to see its latest status.",
      }
    }

    revalidatePath("/dashboard/customer")
    revalidatePath("/dashboard/customer/bookings")
    revalidatePath("/dashboard/technician")
    revalidatePath("/dashboard/technician/requests")
    revalidatePath("/dashboard/admin")
    revalidatePath("/dashboard/admin/bookings")

    return { success: true, message: "Repair request cancelled." }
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
 * The booking is re-read from MongoDB with the customer ownership filter, then
 * its status and payable amount are checked server-side. Only the booking id
 * and customer id go into Stripe metadata; success redirects to the payment
 * verification route, which confirms the session with Stripe before writing the
 * `payments` row and marking the booking paid.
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

    const booking = await getCustomerBookingById(id, auth.user)

    if (!booking) {
      return {
        success: false,
        message: "That booking could not be found on your account.",
      }
    }

    if (booking.status !== "completed") {
      return {
        success: false,
        message: "This booking is not ready for payment yet.",
      }
    }

    if (booking.paymentStatus === "paid") {
      return { success: false, message: "This booking is already paid." }
    }

    const amount =
      booking.finalAmount && booking.finalAmount > 0
        ? booking.finalAmount
        : booking.basePrice
    // Stripe expects the smallest currency unit (cents), rounded to avoid
    // floating-point drift.
    const amountInCents = Math.round(amount * 100)

    if (!Number.isFinite(amountInCents) || amountInCents < 50) {
      return {
        success: false,
        message: "This booking does not have a payable amount yet.",
      }
    }

    const origin = await getAppOrigin()
    const stripe = getStripe()
    const email = readText(auth.user.email)
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      ...(email ? { customer_email: email } : {}),
      client_reference_id: booking.id,
      metadata: {
        bookingId: booking.id,
        customerId: readText(auth.user.id),
      },
      payment_intent_data: {
        metadata: {
          bookingId: booking.id,
        },
      },
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: amountInCents,
            product_data: {
              name: booking.serviceTitle,
              description: `HandiGo! booking ${booking.id}`,
            },
          },
        },
      ],
      success_url: `${origin}/api/payments/verify?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/dashboard/customer/bookings?payment=cancelled`,
    })

    if (!session.url) {
      return {
        success: false,
        message: "Stripe did not return a checkout link. Please try again.",
      }
    }

    return { success: true, url: session.url }
  } catch (error) {
    console.error("Unable to start Stripe checkout", error)

    if (error instanceof Error && error.message.includes("STRIPE_SECRET_KEY")) {
      return {
        success: false,
        message:
          "Online payments are not configured yet. Please contact HandiGo! support.",
      }
    }

    return {
      success: false,
      message: "Could not start the payment. Please try again.",
    }
  }
}
