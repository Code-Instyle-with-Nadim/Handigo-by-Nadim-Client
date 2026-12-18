import { backendRequest, unwrapBackendData } from "@/lib/backend"

/**
 * Look up one Better Auth user (safe projection) from the Express backend by
 * id and/or email. Returns null when neither identity is provided, no user
 * matches, or the backend request fails.
 */
export async function getUserLookup(query: {
  id?: string | null
  email?: string | null
}): Promise<Record<string, unknown> | null> {
  const id = query.id?.trim() ?? ""
  const email = query.email?.trim().toLowerCase() ?? ""

  if (!id && !email) {
    return null
  }

  try {
    const result = await backendRequest<unknown>("/users/lookup", {
      query: {
        id: id || undefined,
        email: email || undefined,
      },
    })

    if (!result.ok) {
      return null
    }

    const data = unwrapBackendData<Record<string, unknown> | null>(result.data)

    return data && typeof data === "object" && !Array.isArray(data) ? data : null
  } catch (error) {
    console.error("Unable to load user lookup", error)

    return null
  }
}
