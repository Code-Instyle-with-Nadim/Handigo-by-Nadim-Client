import { headers } from "next/headers"

import { auth } from "@/lib/auth"

/**
 * Mint a short-lived Better Auth JWT for the signed-in user. Server actions and
 * server components call this through `backendRequest(..., { auth: true })`
 * so the Express backend can verify who is making the request.
 */
export async function getAuthToken(): Promise<string | null> {
  try {
    const result = await auth.api.getToken({
      headers: await headers(),
    })

    return typeof result?.token === "string" && result.token
      ? result.token
      : null
  } catch {
    return null
  }
}
