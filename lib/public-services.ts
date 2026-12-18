import { cache } from "react"
import { ObjectId } from "mongodb"

import type { ServiceRecord } from "@/lib/dashboard-types"
import { db } from "@/lib/mongodb"
import { isServiceCategory, isServiceMode } from "@/lib/service-constants"

const APPROVAL_STATUSES = ["pending", "approved", "rejected"] as const

const baseUrl = process.env.MONGODB_BACKEND_URI?.trim() 

export type ServiceBrowseFilters = {
  q?: string
  category?: string
  mode?: string
  sort?: string
}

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

function isObjectIdString(value: string) {
  return /^[a-f\d]{24}$/i.test(value)
}

function toObjectId(value: string) {
  return isObjectIdString(value) ? new ObjectId(value) : null
}

/**
 * Convert a raw service document from MongoDB into the shared `ServiceRecord`.
 * Services are written by the Express backend and by technician actions, so
 * this fills in defaults for missing titles, prices, modes and approval state.
 * Returns null when the document has no usable id.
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

  const rawMode = asString(record.serviceMode)
  const serviceMode = isServiceMode(rawMode)
    ? (rawMode as ServiceRecord["serviceMode"])
    : "home-visit"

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

function getCreatedTime(service: ServiceRecord) {
  const time = Date.parse(service.createdAt)

  return Number.isNaN(time) ? 0 : time
}

function compareServices(a: ServiceRecord, b: ServiceRecord, sort: string) {
  switch (sort) {
    case "oldest":
      return getCreatedTime(a) - getCreatedTime(b)
    case "price-low":
      return a.basePrice - b.basePrice
    case "price-high":
      return b.basePrice - a.basePrice
    default:
      return getCreatedTime(b) - getCreatedTime(a)
  }
}

function filterAndSortServices(
  services: ServiceRecord[],
  filters: ServiceBrowseFilters
) {
  const query = filters.q?.trim().toLowerCase() ?? ""
  const category =
    filters.category && isServiceCategory(filters.category)
      ? filters.category
      : ""
  const mode = filters.mode && isServiceMode(filters.mode) ? filters.mode : ""
  const sort = filters.sort ?? "newest"

  return services
    .filter((service) => {
      if (category && service.category !== category) {
        return false
      }

      if (mode && service.serviceMode !== mode) {
        return false
      }

      if (query) {
        const haystack = [
          service.title,
          service.category,
          service.description,
          service.serviceArea,
          service.technicianName,
        ]
          .join(" ")
          .toLowerCase()

        if (!haystack.includes(query)) {
          return false
        }
      }

      return true
    })
    .sort((a, b) => {
      const difference = compareServices(a, b, sort)

      return difference !== 0 ? difference : a.title.localeCompare(b.title)
    })
}

/**
 * Public catalog query. Data is read directly from the `services` collection
 * and only documents that are both approved and available are returned, so
 * pending or hidden listings never reach public pages. Search, category, mode
 * and sorting run in memory after normalization; a failed read is logged and
 * treated as an empty catalog.
 */
export async function getApprovedServices(
  query: string 
) {

  try {
const response = await fetch(`${baseUrl}/service/approved${query}`, {
  cache: "no-store",
})

console.log("Status:", response.status)
console.log("URL:", response.url)

const result = await response.json()

console.log("API Result:", result)

if (!response.ok) {
  throw new Error(JSON.stringify(result))
}

return result.data  } catch (error) {
    console.error("Unable to load approved services", error)

    return []
  }
}

/**
 * Load one approved and available service by id. Wrapped in React's `cache` so
 * a page and its metadata share a single MongoDB read per request. Returns null
 * for malformed ids (services use ObjectIds), missing services, unapproved or
 * hidden listings, and read failures.
 */
export const getPublicServiceById = cache(
  async (id: string): Promise<ServiceRecord | null> => {
    const objectId = toObjectId(id)

    if (!objectId) {
      return null
    }

    try {
      const raw = await db.collection("services").findOne({
        _id: objectId,
        approvalStatus: "approved",
        isAvailable: true,
      })

      return raw ? normalizeService(raw) : null
    } catch (error) {
      console.error("Unable to load service", error)

      return null
    }
  }
)

/**
 * The service document carries the technician's display details, but their
 * photo, area and bio live on the Better Auth user document. Look the user up
 * by id or email in one query, since older listings may only have stored an
 * email. If no user matches (or the read fails), the values already on the
 * service document are used instead.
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

  const conditions: Record<string, unknown>[] = []

  if (isObjectIdString(service.technicianId)) {
    conditions.push({ _id: new ObjectId(service.technicianId) })
  }

  const email = normalizeEmail(service.technicianEmail)

  if (email) {
    conditions.push({ email })
  }

  if (conditions.length === 0) {
    return fallback
  }

  try {
    const user = await db.collection("user").findOne({ $or: conditions })

    if (!user) {
      return fallback
    }

    return {
      id:
        user._id instanceof ObjectId
          ? user._id.toHexString()
          : asString(user._id) || fallback.id,
      name: asString(user.name) || fallback.name,
      email: asString(user.email) || fallback.email,
      image: asString(user.image),
      area: asString(user.area) || fallback.area,
      bio: asString(user.bio),
    }
  } catch (error) {
    console.error("Unable to load technician profile", error)

    return fallback
  }
}
