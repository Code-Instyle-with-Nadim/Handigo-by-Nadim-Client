import { cache } from "react"
import { ObjectId } from "mongodb"

import {
  backendRequest,
  readBackendList,
  unwrapBackendData,
} from "@/lib/backend"
import type { ServiceRecord } from "@/lib/dashboard-types"
import { getUserLookup } from "@/lib/users"

const APPROVAL_STATUSES = ["pending", "approved", "rejected"] as const

export type TechnicianSummary = {
  id: string
  name: string
  email: string
  image: string
  area: string
  bio: string
}

function asString(value: unknown, fallback = "") {
  if (typeof value === "string") {
    return value
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return String(value)
  }

  return fallback
}

function asNumber(value: unknown, fallback = 0) {
  const number = Number(value)

  return Number.isFinite(number) ? number : fallback
}

function normalizeEmail(value: unknown) {
  return asString(value).trim().toLowerCase()
}

function toIsoString(value: unknown) {
  if (value instanceof Date) {
    return value.toISOString()
  }

  if (typeof value === "string" && value) {
    const time = Date.parse(value)

    return Number.isNaN(time) ? value : new Date(time).toISOString()
  }

  return ""
}

/**
 * The dashboard writes service modes in kebab-case while older backend records
 * use display labels ("Home Visit"). Normalize every shape to the dashboard's
 * canonical kebab-case value.
 */
function normalizeServiceMode(value: unknown): ServiceRecord["serviceMode"] {
  const mode = asString(value).trim().toLowerCase().replace(/[\s_]+/g, "-")

  return mode === "shop-drop-off" ? "shop-drop-off" : "home-visit"
}

/**
 * Convert a raw service document from the backend into the shared
 * `ServiceRecord`. Services are written by the Express backend and by
 * technician actions, so this fills in defaults for missing titles, prices,
 * modes and approval state. Returns null when the document has no usable id.
 */
export function normalizeService(raw: unknown): ServiceRecord | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return null
  }

  const record = raw as Record<string, unknown>
  const id =
    record._id instanceof ObjectId
      ? record._id.toHexString()
      : asString(record._id) || asString(record.id)

  if (!id) {
    return null
  }

  const rawStatus = asString(record.approvalStatus, "pending").toLowerCase()
  const approvalStatus = (APPROVAL_STATUSES as readonly string[]).includes(
    rawStatus
  )
    ? (rawStatus as ServiceRecord["approvalStatus"])
    : "pending"

  const serviceMode = normalizeServiceMode(record.serviceMode)

  return {
    id,
    title: asString(record.title, "Untitled service"),
    category: asString(record.category, "General"),
    description: asString(record.description),
    basePrice: asNumber(record.basePrice),
    estimatedDuration:
      asString(record.estimatedDuration) || asString(record.duration),
    serviceMode,
    serviceArea: asString(record.serviceArea),
    image: asString(record.image),
    technicianId: asString(record.technicianId),
    technicianName:
      asString(record.technicianName) || asString(record.TechnicianName),
    technicianEmail: normalizeEmail(
      record.technicianEmail || record.email || record.TechnicianEmail
    ),
    approvalStatus,
    isAvailable: record.isAvailable !== false && record.isAvailable !== "false",
    createdAt: toIsoString(record.createdAt),
    updatedAt: toIsoString(record.updatedAt),
  }
}

/**
 * Public catalog query. The Express backend (`GET /service/approved`) applies
 * the approval, availability, search, category, mode and sort filters, so this
 * only fetches, normalizes the rows into `ServiceRecord` and falls back to an
 * empty catalog when the backend is unavailable.
 */
export async function getApprovedServices(
  query: string
): Promise<ServiceRecord[]> {
  const suffix = query
    ? query.startsWith("?")
      ? query
      : `?${query}`
    : ""

  try {
    const result = await backendRequest<unknown>(`/service/approved${suffix}`)

    return readBackendList<unknown>(result)
      .map(normalizeService)
      .filter((service): service is ServiceRecord => service !== null)
  } catch (error) {
    console.error("Unable to load approved services", error)

    return []
  }
}

/**
 * Featured services for the home page: the latest `limit` approved and
 * available listings (`GET /service/approved?limit=6`), newest first. Falls
 * back to an empty list when the backend is unavailable.
 */
export async function getLatestApprovedServices(
  limit = 6
): Promise<ServiceRecord[]> {
  const safeLimit = Math.min(Math.max(Math.floor(Number(limit) || 0), 1), 50)

  try {
    const result = await backendRequest<unknown>("/service/approved", {
      query: { limit: safeLimit },
    })

    return readBackendList<unknown>(result)
      .map(normalizeService)
      .filter((service): service is ServiceRecord => service !== null)
      .slice(0, safeLimit)
  } catch (error) {
    console.error("Unable to load featured services", error)

    return []
  }
}

/**
 * Load one approved and available service by id through the Express backend
 * (`GET /service/public/:id`). Wrapped in React's `cache` so a page and its
 * metadata share a single backend read per request. Returns null for missing,
 * unapproved or hidden listings, and read failures.
 */
export const getPublicServiceById = cache(
  async (id: string): Promise<ServiceRecord | null> => {
    const targetId = id?.trim() ?? ""

    if (!targetId) {
      return null
    }

    try {
      const result = await backendRequest<unknown>(
        `/service/public/${encodeURIComponent(targetId)}`
      )

      if (!result.ok) {
        return null
      }

      return normalizeService(unwrapBackendData<unknown>(result.data))
    } catch (error) {
      console.error("Unable to load service", error)

      return null
    }
  }
)

/**
 * The service document carries the technician's display details, but their
 * photo, area and bio live on the Better Auth user document. Look the user up
 * by id or email through the backend (`GET /users/lookup`) in one request,
 * since older listings may only have stored an email. If no user matches (or
 * the read fails), the values already on the service document are used instead.
 */
export async function getTechnicianSummary(
  service: ServiceRecord
): Promise<TechnicianSummary> {
  const fallback: TechnicianSummary = {
    id: service.technicianId,
    name: service.technicianName || "HandiGo! technician",
    email: service.technicianEmail,
    image: "",
    area: service.serviceArea,
    bio: "",
  }

  const user = await getUserLookup({
    id: service.technicianId,
    email: service.technicianEmail,
  })

  if (!user) {
    return fallback
  }

  const userId =
    user._id instanceof ObjectId
      ? user._id.toHexString()
      : asString(user._id) || asString(user.id)

  return {
    id: userId || fallback.id,
    name: asString(user.name) || fallback.name,
    email: asString(user.email) || fallback.email,
    image: asString(user.image),
    area: asString(user.area) || fallback.area,
    bio: asString(user.bio),
  }
}
