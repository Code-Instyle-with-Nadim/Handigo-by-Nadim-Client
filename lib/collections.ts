import { ObjectId, type Document, type Filter } from "mongodb"

import { db } from "@/lib/mongodb"

/**
 * Handles for the two collections shared with the Express backend. Reading
 * through these avoids the backend's unscoped list endpoints and lets each
 * caller add its own ownership filter.
 */
export const bookingsCollection = db.collection("bookings")
export const paymentsCollection = db.collection("payments")

export function isObjectIdString(value: string) {
  return /^[a-f\d]{24}$/i.test(value)
}

export function toObjectId(value: string) {
  return isObjectIdString(value) ? new ObjectId(value) : null
}

/**
 * Build a filter that finds a document by id regardless of how it was written.
 * Bookings created through the Express backend can store `_id` as a hex string,
 * while other code paths use a real ObjectId. Matching both shapes keeps
 * updates and lookups working with existing records.
 */
export function buildIdFilter(id: string): Filter<Document> {
  const objectId = toObjectId(id)

  return (
    objectId ? { _id: { $in: [id, objectId] } } : { _id: id }
  ) as Filter<Document>
}
