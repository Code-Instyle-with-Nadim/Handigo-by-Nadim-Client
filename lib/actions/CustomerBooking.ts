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
