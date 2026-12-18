"use server"

import { revalidatePath } from "next/cache"

import type { ActionResult } from "@/lib/actions/action-result"
import { requireActionUser } from "@/lib/actions/guard"
import { backendRequest } from "@/lib/backend"
import type { UserRole } from "@/lib/roles"

export async function updateUserRole(
  userId: string,
  role: UserRole
): Promise<ActionResult> {
  const guard = await requireActionUser("admin")

  if (!guard.ok) {
    return { ok: false, error: guard.error }
  }

  if (role !== "customer" && role !== "technician" && role !== "admin") {
    return { ok: false, error: "Please choose a valid role." }
  }

  const targetId = userId?.trim() ?? ""

  if (!targetId) {
    return { ok: false, error: "That user could not be found." }
  }

  if (targetId.toLowerCase() === guard.user.id.toLowerCase()) {
    return { ok: false, error: "You cannot change your own role." }
  }

  try {
    const result = await backendRequest<{ message?: string }>(
      `/users/${encodeURIComponent(targetId)}/role`,
      {
        method: "PATCH",
        body: {
          role,
          actorId: guard.user.id,
        },
      }
    )

    if (!result.ok) {
      return {
        ok: false,
        error: result.message || "That user could not be found.",
      }
    }

    revalidatePath("/dashboard/admin")
    revalidatePath("/dashboard/admin/users")

    return {
      ok: true,
      message: `Role updated to ${role}.`,
    }
  } catch (error) {
    console.error("Unable to update user role", error)

    return {
      ok: false,
      error: "Could not update this user's role. Please try again.",
    }
  }
}
