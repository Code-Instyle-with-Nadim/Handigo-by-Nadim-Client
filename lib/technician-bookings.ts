import { backendRequest, readBackendList } from "@/lib/backend"
import {
  normalizeBooking,
  type BookingSessionUser,
} from "@/lib/customer-bookings"
import type { BookingRecord } from "@/lib/dashboard-types"

/**
 * Load every booking assigned to the signed-in technician through the Express
 * backend's scoped `GET /bookings` endpoint (matching technician id or email).
 * Results are normalized and sorted newest-first, and backend failures return
 * an empty list so the requests page still renders.
 */
export async function getTechnicianBookings(
  user: BookingSessionUser
): Promise<BookingRecord[]> {
  try {
    const result = await backendRequest<unknown>("/bookings", {
      auth: true,
      query: {
        technicianId: user.id,
        technicianEmail: user.email,
      },
    })

    return readBackendList<unknown>(result)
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
