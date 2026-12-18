import { revalidatePath } from "next/cache"

import { backendRequest } from "@/lib/backend"
import { normalizeRole } from "@/lib/roles"
import { getServerSession } from "@/lib/session"

type VerifyResponse = {
  success?: boolean
  status?: "success" | "already-paid" | "cancelled" | string
  message?: string
  bookingId?: string
}

function redirectTo(request: Request, path: string) {
  return Response.redirect(new URL(path, request.url), 303)
}

/**
 * Stripe success redirect handler for customer payments.
 *
 * Stripe sends the browser here after checkout with `session_id`. The route
 * re-checks the Better Auth customer session, then asks the Express backend's
 * `POST /payments/verify-checkout` endpoint to verify the session with Stripe,
 * compare the paid amount against the booking, upsert the receipt in
 * `payments` and mark the booking as `paid`. Every failure path redirects back
 * to the bookings page with a status the UI can display.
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
    const result = await backendRequest<VerifyResponse>(
      "/payments/verify-checkout",
      {
        method: "POST",
        body: {
          sessionId,
          customerId: String(session.user.id),
          customerEmail: session.user.email ?? "",
        },
      }
    )

    if (!result.ok) {
      console.error(
        "Unable to verify Stripe checkout session",
        result.status,
        result.message
      )

      return redirectTo(request, "/dashboard/customer/bookings?payment=failed")
    }

    const status = result.data?.status ?? ""

    if (status === "cancelled") {
      return redirectTo(
        request,
        "/dashboard/customer/bookings?payment=cancelled"
      )
    }

    if (status === "success" || status === "already-paid") {
      revalidatePath("/dashboard/customer")
      revalidatePath("/dashboard/customer/bookings")
      revalidatePath("/dashboard/customer/payments")
      revalidatePath("/dashboard/admin")
      revalidatePath("/dashboard/admin/bookings")
      revalidatePath("/dashboard/admin/transactions")

      return redirectTo(request, "/dashboard/customer/bookings?payment=success")
    }

    return redirectTo(request, "/dashboard/customer/bookings?payment=failed")
  } catch (error) {
    console.error("Unable to verify Stripe checkout session", error)

    return redirectTo(request, "/dashboard/customer/bookings?payment=failed")
  }
}
