"use server"

import { revalidatePath } from "next/cache"

import { buildIdFilter } from "@/lib/collections"
import { db } from "@/lib/mongodb"
import { normalizeRole } from "@/lib/roles"
import { getServerSession } from "@/lib/session"

type ActionResult =
  { success: true; message: string } | { success: false; message: string }

type ReviewableStatus = "approved" | "rejected"

/** Require an authenticated admin before touching service records. */
async function requireAdmin() {
  const session = await getServerSession()
  const user = session?.user

  if (!user) {
    return {
      ok: false as const,
      message: "Please sign in as an admin to review services.",
    }
  }

  if (normalizeRole(user.role) !== "admin") {
    return {
      ok: false as const,
      message: "Only admin accounts can approve or reject services.",
    }
  }

  return { ok: true as const, user }
}

/**
 * Approve or reject a service from the admin dashboard.
 *
 * Updates the shared `services` collection by id (matching either an ObjectId
 * or a hex string), records who reviewed it and when, then revalidates the
 * public catalog and both dashboards. Returns a friendly failure when the
 * service is missing or the caller is not an admin.
 */
export async function setServiceApprovalStatus(
  serviceId: string,
  status: ReviewableStatus
): Promise<ActionResult> {
  try {
    const admin = await requireAdmin()

    if (!admin.ok) {
      return { success: false, message: admin.message }
    }

    const targetId = serviceId?.trim() ?? ""

    if (!targetId) {
      return { success: false, message: "That service could not be found." }
    }

    if (status !== "approved" && status !== "rejected") {
      return { success: false, message: "Please choose a valid review action." }
    }

    const now = new Date()
    const result = await db
      .collection("services")
      .updateOne(buildIdFilter(targetId), {
        $set: {
          approvalStatus: status,
          reviewedAt: now,
          reviewedBy: admin.user.email || String(admin.user.id),
          updatedAt: now,
        },
      })

    if (result.matchedCount === 0) {
      return { success: false, message: "That service could not be found." }
    }

    revalidatePath("/services")
    revalidatePath(`/services/${targetId}`)
    revalidatePath("/dashboard/admin")
    revalidatePath("/dashboard/admin/services")
    revalidatePath("/dashboard/technician")
    revalidatePath("/dashboard/technician/my-services")

    return {
      success: true,
      message:
        status === "approved"
          ? "Service approved. It is now live for customers."
          : "Service rejected. The technician can revise and resubmit it.",
    }
  } catch (error) {
    console.error("Unable to review service", error)

    return {
      success: false,
      message: "Could not review this service. Please try again.",
    }
  }
}
