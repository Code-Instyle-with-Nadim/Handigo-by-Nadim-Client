"use server"

import type { ActionResult } from "@/lib/actions/action-result"
import { requireActionUser } from "@/lib/actions/guard"
import { backendRequest } from "@/lib/backend"
import { getAppOrigin } from "@/lib/request-origin"

type CheckoutResponse = {
  success?: boolean
  url?: string
  message?: string
}

function isValidBookingId(value: string) {
  return /^[a-f\d]{24}$/i.test(value)
}

export async function startBookingPayment(
  bookingId: string
): Promise<ActionResult<{ url: string }>> {
  const guard = await requireActionUser("customer")

  if (!guard.ok) {
    return { ok: false, error: guard.error }
  }

  const id = bookingId?.trim() ?? ""

  if (!isValidBookingId(id)) {
    return { ok: false, error: "That booking could not be found." }
  }

  try {
    const origin = await getAppOrigin()
    const result = await backendRequest<CheckoutResponse>(
      "/payments/checkout",
      {
        method: "POST",
        body: {
          bookingId: id,
          customerId: guard.user.id,
          customerEmail: guard.user.email,
          origin,
        },
      }
    )

    if (!result.ok) {
      return {
        ok: false,
        error: result.message || "Unable to start payment. Please try again.",
      }
    }

    const url = typeof result.data?.url === "string" ? result.data.url : ""

    if (!url) {
      return {
        ok: false,
        error: "Stripe did not return a checkout link. Please try again.",
      }
    }

    return {
      ok: true,
      message: "Redirecting to Stripe Checkout…",
      data: { url },
    }
  } catch (error) {
    console.error("Unable to start Stripe checkout", error)

    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Unable to start payment. Please try again.",
    }
  }
}
