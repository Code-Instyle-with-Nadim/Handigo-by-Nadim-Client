"use server"

import { revalidatePath } from "next/cache"

import type { ActionResult } from "@/lib/actions/action-result"
import { requireActionUser } from "@/lib/actions/guard"
import { backendRequest } from "@/lib/backend"
import type { BookingStatus } from "@/lib/dashboard-types"

function isObjectIdString(value: string) {
  return /^[a-f\d]{24}$/i.test(value)
}

function revalidateBookingPaths() {
  revalidatePath("/dashboard/customer")
  revalidatePath("/dashboard/customer/bookings")
  revalidatePath("/dashboard/customer/payments")
  revalidatePath("/dashboard/technician")
  revalidatePath("/dashboard/technician/requests")
  revalidatePath("/dashboard/admin")
  revalidatePath("/dashboard/admin/bookings")
  revalidatePath("/dashboard/admin/transactions")
}

export async function cancelBooking(bookingId: string): Promise<ActionResult> {
  const guard = await requireActionUser("customer")

  if (!guard.ok) {
    return { ok: false, error: guard.error }
  }

  const id = bookingId?.trim() ?? ""

  if (!isObjectIdString(id)) {
    return { ok: false, error: "That booking could not be found." }
  }

  try {
    const result = await backendRequest<{ message?: string }>(
      `/bookings/${encodeURIComponent(id)}/cancel`,
      {
        method: "POST",
        body: {
          customerId: guard.user.id,
          customerEmail: guard.user.email,
        },
      }
    )

    if (!result.ok) {
      return {
        ok: false,
        error:
          result.message ||
          "Only requests that are still waiting for a technician can be cancelled.",
      }
    }

    revalidateBookingPaths()

    return { ok: true, message: "Booking cancelled." }
  } catch (error) {
    console.error("Unable to cancel booking", error)

    return {
      ok: false,
      error: "Could not cancel this booking. Please try again.",
    }
  }
}

async function moveBookingStatus(
  bookingId: string,
  from: BookingStatus,
  to: BookingStatus,
  successMessage: string,
  finalAmount?: number
): Promise<ActionResult> {
  const guard = await requireActionUser("technician")

  if (!guard.ok) {
    return { ok: false, error: guard.error }
  }

  const id = bookingId?.trim() ?? ""

  if (!isObjectIdString(id)) {
    return { ok: false, error: "That booking could not be found." }
  }

  try {
    const result = await backendRequest<{ message?: string }>(
      `/bookings/${encodeURIComponent(id)}/transition`,
      {
        method: "POST",
        body: {
          technicianId: guard.user.id,
          technicianEmail: guard.user.email,
          expectedStatus: from,
          nextStatus: to,
          ...(finalAmount !== undefined ? { finalAmount } : {}),
        },
      }
    )

    if (!result.ok) {
      return {
        ok: false,
        error:
          result.message ||
          "This booking is no longer in a state that allows that action.",
      }
    }

    revalidateBookingPaths()

    return { ok: true, message: successMessage }
  } catch (error) {
    console.error("Unable to update booking", error)

    return {
      ok: false,
      error: "Could not update this booking. Please try again.",
    }
  }
}

export async function acceptBooking(bookingId: string): Promise<ActionResult> {
  return moveBookingStatus(
    bookingId,
    "requested",
    "accepted",
    "Booking accepted. You can start the work when you arrive."
  )
}

export async function rejectBooking(bookingId: string): Promise<ActionResult> {
  return moveBookingStatus(
    bookingId,
    "requested",
    "rejected",
    "Booking rejected."
  )
}

export async function startBooking(bookingId: string): Promise<ActionResult> {
  return moveBookingStatus(
    bookingId,
    "accepted",
    "in-progress",
    "Work started. The customer can see the job is in progress."
  )
}

export async function completeBooking(
  bookingId: string,
  finalAmount: number
): Promise<ActionResult> {
  const amount = Number(finalAmount)

  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, error: "Final amount must be a positive number." }
  }

  if (amount > 1_000_000) {
    return { ok: false, error: "Final amount looks too large." }
  }

  return moveBookingStatus(
    bookingId,
    "in-progress",
    "completed",
    "Job completed. The customer can now pay the final amount.",
    Math.round(amount * 100) / 100
  )
}
