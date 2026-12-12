import { MongoClient } from "mongodb"

/**
 * Shared data source for every direct MongoDB query in `lib/` (bookings,
 * payments, services, users and admin stats). The URI comes from the
 * environment; the localhost fallback keeps `next dev` usable when no env file
 * is present. The same database is written by the Express backend, which is why
 * the dashboard can query it without an HTTP request.
 */
const mongoUri =
  process.env.MONGODB_CONNECT_URI?.trim() ||
  process.env.MONGODB_URI?.trim() ||
  "mongodb://localhost:27017/Handigo"

const mongoDatabase = process.env.MONGODB_DB?.trim() || "Handigo"

/**
 * Keep a single MongoClient across hot reloads in development. Creating a new
 * client on every module evaluation quickly exhausts the connection pool.
 */
const globalForMongo = globalThis as typeof globalThis & {
  handigoMongoClient?: MongoClient
}

export const mongoClient =
  globalForMongo.handigoMongoClient ??
  new MongoClient(mongoUri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 8_000,
  })

if (process.env.NODE_ENV !== "production") {
  globalForMongo.handigoMongoClient = mongoClient
}

/**
 * The database handle every `db.collection(...)` call in `lib/` uses. Reusing
 * one client/database keeps reads on the same connection pool as Better Auth.
 */
export const db = mongoClient.db(mongoDatabase)
