import { revalidatePath } from "next/cache"

import {
  bookingsCollection,
  buildIdFilter,
  paymentsCollection,
} from "@/lib/collections"
import { customerOwnershipFilter } from "@/lib/customer-bookings"
import { getStripeTransactionId, retrieveCheckoutSession } from "@/lib/stripe"
import { normalizeRole } from "@/lib/roles"
import { getServerSession } from "@/lib/session"

function redirectTo(request: Request, path: string) {
  return Response.redirect(new URL(path, request.url), 303)
}

/**
 * Stripe success redirect handler for customer payments.
 *
 * Stripe sends the browser here after checkout with `session_id`. The route
 * re-checks the Better Auth customer session, retrieves the session from Stripe
 * (never trusting the query string alone), verifies the paid amount against the
 * booking, then upserts the receipt in `payments` and flips the booking to
 * `paid`. Every failure path redirects back to the bookings page with a status
 * the UI can display.
 */
export async function GET(request: Request) {
  const url = new URL(request.url)
  const sessionId = url.searchParams.get("session_id")

  if (!sessionId) {
    return redirectTo(request, "/dashboard/customer/bookings?payment=failed")
  }

  const session = await getServerSession()

  if (!session?.user || normalizeRole(session.user.role) !== "customer") {
    return redirectTo(
      request,
      `/sign-in?redirect=${encodeURIComponent("/dashboard/customer/bookings")}`
    )
  }

  try {
    // Ask Stripe directly so a crafted URL cannot fake a payment.
    const checkout = await retrieveCheckoutSession(sessionId)

    if (checkout.payment_status !== "paid") {
      return redirectTo(
        request,
        "/dashboard/customer/bookings?payment=cancelled"
      )
    }

    const bookingId =
      checkout.metadata?.bookingId || checkout.client_reference_id || ""

    if (!bookingId) {
      return redirectTo(request, "/dashboard/customer/bookings?payment=failed")
    }

    const booking = await bookingsCollection.findOne({
      $and: [buildIdFilter(bookingId), customerOwnershipFilter(session.user)],
    })

    // Only the booking's owner may complete this payment.
    if (!booking) {
      return redirectTo(request, "/dashboard/customer/bookings?payment=failed")
    }

    if (booking.paymentStatus === "paid") {
      return redirectTo(request, "/dashboard/customer/bookings?payment=success")
    }

    if (booking.status !== "completed") {
      return redirectTo(request, "/dashboard/customer/bookings?payment=failed")
    }

    const finalAmount = Number(booking.finalAmount)
    const basePrice = Number(booking.basePrice)
    const expectedAmount =
      Number.isFinite(finalAmount) && finalAmount > 0
        ? finalAmount
        : Number.isFinite(basePrice) && basePrice > 0
          ? basePrice
          : 0
    const paidAmount = (checkout.amount_total ?? 0) / 100

    // Compare what Stripe charged with what the booking expects before saving.
    if (expectedAmount <= 0 || Math.abs(paidAmount - expectedAmount) > 0.01) {
      console.error("Stripe amount mismatch for booking", bookingId, {
        expectedAmount,
        paidAmount,
      })

      return redirectTo(request, "/dashboard/customer/bookings?payment=failed")
    }

    const paidAt = new Date()

    // Upsert keeps the write idempotent if Stripe hits this route twice.
    await paymentsCollection.updateOne(
      { bookingId: booking._id.toString() },
      {
        $setOnInsert: {
          bookingId: booking._id.toString(),
          customerId: booking.customerId,
          customerName: booking.customerName,
          customerEmail: booking.customerEmail,
          technicianId: booking.technicianId,
          technicianName: booking.technicianName,
          technicianEmail: booking.technicianEmail,
          serviceId: booking.serviceId,
          serviceTitle: booking.serviceTitle,
          amount: expectedAmount,
          transactionId: getStripeTransactionId(checkout),
          stripeSessionId: checkout.id,
          paidAt,
          createdAt: paidAt,
        },
      },
      { upsert: true }
    )

    await bookingsCollection.updateOne(buildIdFilter(bookingId), {
      $set: {
        paymentStatus: "paid",
        updatedAt: paidAt,
      },
    })

    revalidatePath("/dashboard/customer")
    revalidatePath("/dashboard/customer/bookings")
    revalidatePath("/dashboard/customer/payments")
    revalidatePath("/dashboard/admin")
    revalidatePath("/dashboard/admin/bookings")
    revalidatePath("/dashboard/admin/transactions")

    return redirectTo(request, "/dashboard/customer/bookings?payment=success")
  } catch (error) {
    console.error("Unable to verify Stripe checkout session", error)

    return redirectTo(request, "/dashboard/customer/bookings?payment=failed")
  }
}
