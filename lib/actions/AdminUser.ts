"use server"

import { revalidatePath } from "next/cache"

import { backendRequest } from "@/lib/backend"
import { normalizeRole, type UserRole } from "@/lib/roles"
import { getServerSession } from "@/lib/session"

type ActionResult =
  { success: true; message: string } | { success: false; message: string }

const ASSIGNABLE_ROLES: UserRole[] = ["customer", "technician", "admin"]

const ROLE_LABELS: Record<UserRole, string> = {
  customer: "Customer",
  technician: "Technician",
  admin: "Admin",
}

/** Require an authenticated admin before changing user records. */
async function requireAdmin() {
  const session = await getServerSession()
  const user = session?.user

  if (!user) {
    return {
      ok: false as const,
      message: "Please sign in as an admin to manage users.",
    }
  }

  if (normalizeRole(user.role) !== "admin") {
    return {
      ok: false as const,
      message: "Only admin accounts can change a user's role.",
    }
  }

  return { ok: true as const, user }
}

/**
 * Change another user's role from the admin users page.
 *
 * The Express backend's `PATCH /users/:id/role` endpoint validates the role
 * and refuses changing the caller's own role, then updates the user record.
 * The admin views are revalidated afterwards.
 */
export async function updateUserRole(
  userId: string,
  role: UserRole
): Promise<ActionResult> {
  try {
    const admin = await requireAdmin()

    if (!admin.ok) {
      return { success: false, message: admin.message }
    }

    const targetId = userId?.trim() ?? ""

    if (!targetId) {
      return { success: false, message: "That user could not be found." }
    }

    const actorId = String(admin.user.id)

    if (targetId.toLowerCase() === actorId.toLowerCase()) {
      return {
        success: false,
        message: "You cannot change your own role.",
      }
    }

    if (!ASSIGNABLE_ROLES.includes(role)) {
      return {
        success: false,
        message: "Please choose a valid role.",
      }
    }

    const result = await backendRequest<{ message?: string }>(
      `/users/${encodeURIComponent(targetId)}/role`,
      {
        method: "PATCH",
        auth: true,
        body: {
          role,
          actorId,
        },
      }
    )

    if (!result.ok) {
      return {
        success: false,
        message: result.message || "That user could not be found.",
      }
    }

    revalidatePath("/dashboard/admin")
    revalidatePath("/dashboard/admin/users")

    return {
      success: true,
      message: `Role updated to ${ROLE_LABELS[role]}.`,
    }
  } catch (error) {
    console.error("Unable to update user role", error)

    return {
      success: false,
      message: "Could not update this user's role. Please try again.",
    }
  }
}
