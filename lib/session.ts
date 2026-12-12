import { headers } from "next/headers"

import { auth } from "@/lib/auth"

/**
 * Read the Better Auth session on the server. Better Auth resolves the session
 * cookie from the incoming request headers and returns the signed-in user (or
 * null). Shared by pages, server actions and route handlers so every data fetch
 * can scope its query to the current user.
 */
export async function getServerSession() {
  return auth.api.getSession({
    headers: await headers(),
  })
}
