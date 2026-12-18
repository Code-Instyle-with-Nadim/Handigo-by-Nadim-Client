import { ObjectId, type Document, type Filter } from "mongodb"

import { bookingsCollection, isObjectIdString } from "@/lib/collections"
import {
  normalizeBooking,
  type BookingSessionUser,
} from "@/lib/customer-bookings"
import type { BookingRecord } from "@/lib/dashboard-types"

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

/**
 * Scope technician actions to the signed-in technician. Bookings written by the
 * Express backend store the owner as `technicianEmail`; older records may only
 * have `technicianId`, so match either field.
 */
export function technicianOwnershipFilter(
  user: BookingSessionUser
): Filter<Document> {
  const technicianId = user.id?.trim() ?? ""
  const email = user.email?.trim().toLowerCase() ?? ""
  const clauses: Filter<Document>[] = []

  if (email) {
    // The backend records the assigned technician by email on new bookings.
    clauses.push({
      technicianEmail: {
        $regex: `^${escapeRegExp(email)}$`,
        $options: "i",
      },
    })
  }

  if (technicianId) {
    // Older bookings may only carry the technician's id, in either shape.
    clauses.push({ technicianId })

    if (isObjectIdString(technicianId)) {
      clauses.push({ technicianId: new ObjectId(technicianId) })
    }
  }

  // Without a technician identity, match nothing instead of everything.
  return (
    clauses.length > 0 ? { $or: clauses } : { _id: { $in: [] } }
  ) as Filter<Document>
}

/**
 * Load every booking assigned to the signed-in technician from the shared
 * `bookings` collection. Ownership is matched inside the query (email or id),
 * results are normalized and sorted newest-first, and database failures return
 * an empty list so the requests page still renders.
 */
export async function getTechnicianBookings(
  user: BookingSessionUser
): Promise<BookingRecord[]> {
  try {
    const raw = await bookingsCollection
      .find(technicianOwnershipFilter(user))
      .toArray()

    return raw
      .map(normalizeBooking)
      .filter((booking): booking is BookingRecord => booking !== null)
      .sort((a, b) => {
        const createdDifference =
          (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0)

        if (createdDifference !== 0) {
          return createdDifference
        }

        return (
          (Date.parse(b.preferredDate) || 0) -
          (Date.parse(a.preferredDate) || 0)
        )
      })
  } catch (error) {
    console.error("Unable to load technician bookings", error)

    return []
  }
}
