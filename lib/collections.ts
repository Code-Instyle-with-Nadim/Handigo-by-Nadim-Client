import { ObjectId, type Document, type Filter } from "mongodb"

/**
 * Pure ObjectId helpers kept for legacy callers. All database access now goes
 * through the Express backend (`lib/backend.ts`).
 */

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
