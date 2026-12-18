"use server"

import { revalidatePath } from "next/cache"

import {
  bookingsCollection,
  buildIdFilter,
  isObjectIdString,
} from "@/lib/collections"
import type { BookingStatus } from "@/lib/dashboard-types"
import { normalizeRole } from "@/lib/roles"
import { getServerSession } from "@/lib/session"
import { technicianOwnershipFilter } from "@/lib/technician-bookings"

type ActionResult =
  { success: true; message: string } | { success: false; message: string }

function readText(value: unknown) {
  return typeof value === "string" ? value.trim() : ""
}

function parseFinalAmount(value: unknown) {
  const amount = Number(value)

  if (!Number.isFinite(amount) || amount <= 0 || amount > 1_000_000) {
    return null
  }

  return Math.round(amount * 100) / 100
}

/** Require an authenticated technician before changing booking status. */
async function requireTechnician() {
  const session = await getServerSession()
  const user = session?.user

  if (!user) {
    return {
      ok: false as const,
      message: "Please sign in as a technician to manage requests.",
    }
  }

  if (normalizeRole(user.role) !== "technician") {
    return {
      ok: false as const,
      message: "Only technicians can manage booking requests.",
    }
  }

  return { ok: true as const, user }
}

function revalidateBookingPaths() {
  revalidatePath("/dashboard/technician")
  revalidatePath("/dashboard/technician/requests")
  revalidatePath("/dashboard/customer")
  revalidatePath("/dashboard/customer/bookings")
  revalidatePath("/dashboard/admin")
  revalidatePath("/dashboard/admin/bookings")
}

/**
 * Shared status transition for technician actions. The MongoDB update is
 * filtered by booking id, technician ownership and the expected current status,
 * so double clicks or stale pages cannot skip a step or touch someone else's
 * job. A zero match count is reported as "already updated".
 */
async function transitionBooking({
  bookingId,
  expectedStatus,
  nextStatus,
  finalAmount,
  successMessage,
}: {
  bookingId: string
  expectedStatus: BookingStatus
  nextStatus: BookingStatus
  finalAmount?: number
  successMessage: string
}): Promise<ActionResult> {
  try {
    const auth = await requireTechnician()

    if (!auth.ok) {
      return { success: false, message: auth.message }
    }

    const id = readText(bookingId)

    if (!isObjectIdString(id)) {
      return { success: false, message: "That booking could not be found." }
    }

    const update: Record<string, unknown> = {
      status: nextStatus,
      updatedAt: new Date(),
    }

    if (finalAmount !== undefined) {
      update.finalAmount = finalAmount
      update.paymentStatus = "unpaid"
    }

    const result = await bookingsCollection.updateOne(
      {
        $and: [
          buildIdFilter(id),
          technicianOwnershipFilter(auth.user),
          { status: expectedStatus },
        ],
      },
      { $set: update }
    )

    if (result.matchedCount === 0) {
      return {
        success: false,
        message:
          "This request has already been updated. Refresh the page to see its latest status.",
      }
    }

    revalidateBookingPaths()

    return { success: true, message: successMessage }
  } catch (error) {
    console.error("Unable to update technician booking", error)

    return {
      success: false,
      message: "Could not update this request. Please try again.",
    }
  }
}

export async function acceptBookingRequest(
  bookingId: string
): Promise<ActionResult> {
  return transitionBooking({
    bookingId,
    expectedStatus: "requested",
    nextStatus: "accepted",
    successMessage:
      "Request accepted. Start the work when you are ready to visit.",
  })
}

export async function rejectBookingRequest(
  bookingId: string
): Promise<ActionResult> {
  return transitionBooking({
    bookingId,
    expectedStatus: "requested",
    nextStatus: "rejected",
    successMessage: "Request rejected. The customer can book another service.",
  })
}

export async function startBookingWork(
  bookingId: string
): Promise<ActionResult> {
  return transitionBooking({
    bookingId,
    expectedStatus: "accepted",
    nextStatus: "in-progress",
    successMessage:
      "Work started. Mark the job completed when you have finished.",
  })
}

export async function completeBookingWork(
  bookingId: string,
  finalAmount: number
): Promise<ActionResult> {
  const amount = parseFinalAmount(finalAmount)

  if (amount === null) {
    return {
      success: false,
      message: "Enter a final amount greater than 0.",
    }
  }

  return transitionBooking({
    bookingId,
    expectedStatus: "in-progress",
    nextStatus: "completed",
    finalAmount: amount,
    successMessage:
      "Job marked as completed. The customer can now pay the final amount.",
  })
}
