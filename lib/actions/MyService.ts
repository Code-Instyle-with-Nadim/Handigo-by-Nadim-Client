"use server"

import { revalidatePath } from "next/cache"

import { backendRequest, readBackendList } from "@/lib/backend"
import type { ServiceRecord } from "@/lib/dashboard-types"
import { normalizeService } from "@/lib/public-services"
import { normalizeRole } from "@/lib/roles"
import { getServerSession } from "@/lib/session"
import { isServiceCategory, isServiceMode } from "@/lib/service-constants"

export type UpdateMyServiceInput = {
  title: string
  category: string
  description: string
  image: string
  basePrice: number
  estimatedDuration: string
  serviceMode: string
  serviceArea: string
}

type ActionResult =
  { success: true; message: string } | { success: false; message: string }

type ValidatedServiceInput = {
  title: string
  category: string
  description: string
  image: string
  basePrice: number
  estimatedDuration: string
  serviceMode: ServiceRecord["serviceMode"]
  serviceArea: string
}

function normalizeEmail(value: unknown) {
  return typeof value === "string" ? value.trim().toLowerCase() : ""
}

/**
 * Load the services owned by one technician through the Express backend's
 * `GET /service/:email` endpoint (which matches all legacy owner email
 * fields). Results are normalized, sorted newest-first, and any failure is
 * logged and returns [].
 */
export async function FindMyService(email: string): Promise<ServiceRecord[]> {
  try {
    const normalizedEmail = normalizeEmail(email)

    if (!normalizedEmail) {
      return []
    }

    const result = await backendRequest<unknown>(
      `/service/${encodeURIComponent(normalizedEmail)}`,
      { auth: true }
    )

    return readBackendList<unknown>(result)
      .map(normalizeService)
      .filter((service): service is ServiceRecord => service !== null)
      .filter((service) => service.technicianEmail === normalizedEmail)
      .sort((a, b) => {
        const aTime = Date.parse(a.createdAt) || 0
        const bTime = Date.parse(b.createdAt) || 0

        return bTime - aTime
      })
  } catch (error) {
    console.error("Error fetching service data:", error)
    return []
  }
}

/**
 * Read the technician's Better Auth session. Returns a typed failure when the
 * caller is signed out or not a technician, so each mutation can answer with a
 * user-facing message.
 */
async function getTechnicianSession() {
  const session = await getServerSession()
  const user = session?.user

  if (!user) {
    return {
      ok: false as const,
      message: "Please sign in as a technician before managing services.",
    }
  }

  if (normalizeRole(user.role) !== "technician") {
    return {
      ok: false as const,
      message: "Only technician accounts can manage services.",
    }
  }

  return {
    ok: true as const,
    user,
    email: normalizeEmail(user.email),
  }
}

function revalidateServicePaths() {
  revalidatePath("/services")
  revalidatePath("/dashboard/technician")
  revalidatePath("/dashboard/technician/my-services")
  revalidatePath("/dashboard/admin")
  revalidatePath("/dashboard/admin/services")
}

function validateInput(input: UpdateMyServiceInput) {
  const title = input.title?.trim() ?? ""
  const category = input.category?.trim() ?? ""
  const description = input.description?.trim() ?? ""
  const image = input.image?.trim() ?? ""
  const estimatedDuration = input.estimatedDuration?.trim() ?? ""
  const serviceMode = input.serviceMode?.trim() ?? ""
  const serviceArea = input.serviceArea?.trim() ?? ""
  const basePrice = Number(input.basePrice)

  if (title.length < 5) {
    return {
      success: false as const,
      message: "Service title must be at least 5 characters.",
    }
  }

  if (title.length > 80) {
    return {
      success: false as const,
      message: "Keep the service title under 80 characters.",
    }
  }

  if (!isServiceCategory(category)) {
    return {
      success: false as const,
      message: "Please choose a valid service category.",
    }
  }

  if (description.length < 20) {
    return {
      success: false as const,
      message: "Describe the service in at least 20 characters.",
    }
  }

  if (description.length > 600) {
    return {
      success: false as const,
      message: "Keep the description under 600 characters.",
    }
  }

  if (!/^https?:\/\//i.test(image)) {
    return {
      success: false as const,
      message: "Please upload a service banner before saving.",
    }
  }

  if (!Number.isFinite(basePrice) || basePrice <= 0) {
    return {
      success: false as const,
      message: "Please enter a starting price greater than 0.",
    }
  }

  if (!estimatedDuration) {
    return {
      success: false as const,
      message: "Please add an estimated duration.",
    }
  }

  if (!isServiceMode(serviceMode)) {
    return {
      success: false as const,
      message: "Please choose a valid service mode.",
    }
  }

  if (!serviceArea) {
    return {
      success: false as const,
      message: "Please add the area you cover.",
    }
  }

  return {
    success: true as const,
    value: {
      title,
      category,
      description,
      image,
      basePrice,
      estimatedDuration,
      serviceMode: serviceMode as ServiceRecord["serviceMode"],
      serviceArea,
    } satisfies ValidatedServiceInput,
  }
}

function isValidServiceId(id: string) {
  return /^[a-f\d]{24}$/i.test(id)
}

/**
 * Update a technician-owned service through the backend. Ownership is passed
 * with the request and enforced atomically inside the backend update. Any edit
 * resets its approval status to `pending` so an admin re-reviews the new
 * content before it is public again.
 */
export async function updateMyService(
  id: string,
  input: UpdateMyServiceInput
): Promise<ActionResult> {
  try {
    const session = await getTechnicianSession()

    if (!session.ok) {
      return { success: false, message: session.message }
    }

    if (!isValidServiceId(id)) {
      return { success: false, message: "That service could not be found." }
    }

    const validated = validateInput(input)

    if (!validated.success) {
      return { success: false, message: validated.message }
    }

    const result = await backendRequest<{ message?: string }>(
      `/service/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        auth: true,
        query: {
          ownerEmail: session.email,
          ownerId: String(session.user.id),
        },
        body: {
          ...validated.value,
          approvalStatus: "pending",
        },
      }
    )

    if (!result.ok) {
      return {
        success: false,
        message: result.message || "Unable to update this service.",
      }
    }

    revalidateServicePaths()

    return {
      success: true,
      message:
        "Service updated. It has been sent back to the admin queue for approval.",
    }
  } catch (error) {
    console.error("Unable to update service", error)

    return {
      success: false,
      message: "Could not update your service. Please try again.",
    }
  }
}

/**
 * Delete a technician-owned service through the backend, which verifies
 * ownership inside the delete, then refreshes the public and dashboard lists.
 */
export async function deleteMyService(id: string): Promise<ActionResult> {
  try {
    const session = await getTechnicianSession()

    if (!session.ok) {
      return { success: false, message: session.message }
    }

    if (!isValidServiceId(id)) {
      return { success: false, message: "That service could not be found." }
    }

    const result = await backendRequest<{ message?: string }>(
      `/service/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
        auth: true,
        query: {
          ownerEmail: session.email,
          ownerId: String(session.user.id),
        },
      }
    )

    if (!result.ok) {
      return {
        success: false,
        message: result.message || "Unable to delete this service.",
      }
    }

    revalidateServicePaths()

    return {
      success: true,
      message: "Service deleted. It no longer appears on public pages.",
    }
  } catch (error) {
    console.error("Unable to delete service", error)

    return {
      success: false,
      message: "Could not delete this service. Please try again.",
    }
  }
}

/**
 * Flip a technician-owned service's public availability through the backend,
 * where ownership is enforced atomically. Hidden services stay in the
 * technician's list but disappear from the public catalog.
 */
export async function toggleMyServiceAvailability(
  id: string,
  isAvailable: boolean
): Promise<ActionResult> {
  try {
    const session = await getTechnicianSession()

    if (!session.ok) {
      return { success: false, message: session.message }
    }

    if (!isValidServiceId(id)) {
      return { success: false, message: "That service could not be found." }
    }

    if (typeof isAvailable !== "boolean") {
      return {
        success: false,
        message: "Please choose a valid availability state.",
      }
    }

    const result = await backendRequest<{ message?: string }>(
      `/service/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        auth: true,
        query: {
          ownerEmail: session.email,
          ownerId: String(session.user.id),
        },
        body: { isAvailable },
      }
    )

    if (!result.ok) {
      return {
        success: false,
        message: result.message || "Unable to change availability.",
      }
    }

    revalidateServicePaths()

    return {
      success: true,
      message: isAvailable
        ? "Service is now available to customers."
        : "Service hidden. It no longer appears on public pages.",
    }
  } catch (error) {
    console.error("Unable to toggle service availability", error)

    return {
      success: false,
      message: "Could not change availability. Please try again.",
    }
  }
}
