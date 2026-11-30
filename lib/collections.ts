import { ObjectId, type Document, type Filter } from "mongodb"

import { db } from "@/lib/mongodb"

export const bookingsCollection = db.collection("bookings")
export const paymentsCollection = db.collection("payments")

export function isObjectIdString(value: string) {
  return /^[a-f\d]{24}$/i.test(value)
}

export function toObjectId(value: string) {
  return isObjectIdString(value) ? new ObjectId(value) : null
}

/**
 * Bookings created through the Express backend can store `_id` as a hex
 * string, while other code paths use a real ObjectId. Match both shapes so
 * actions keep working with existing records.
 */
export function buildIdFilter(id: string): Filter<Document> {
  const objectId = toObjectId(id)

  return (
    objectId ? { _id: { $in: [id, objectId] } } : { _id: id }
  ) as Filter<Document>
}
