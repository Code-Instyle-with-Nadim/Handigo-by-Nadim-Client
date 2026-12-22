/**
 * Thin server-side client for the Express backend. Every data read and write
 * in the Next.js app goes through these helpers instead of opening MongoDB
 * directly from multiple places.
 */

import { getAuthToken } from "@/lib/auth-token"

export type BackendResult<T = unknown> = {
  ok: boolean
  status: number
  message: string
  data: T | null
}

export class BackendError extends Error {
  status: number

  constructor(message: string, status = 500) {
    super(message)
    this.name = "BackendError"
    this.status = status
  }
}

type BackendRequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE"
  body?: unknown
  query?: Record<string, string | number | boolean | null | undefined>
  timeoutMs?: number
  /** Send the signed-in user's Better Auth JWT in the Authorization header. */
  auth?: boolean
}

function getBackendBaseUrl() {
  const baseUrl = process.env.MONGODB_BACKEND_URI?.trim().replace(/\/+$/, "")

  if (!baseUrl) {
    throw new BackendError("MONGODB_BACKEND_URI is not configured.", 500)
  }

  return baseUrl
}

function buildQueryString(
  query?: Record<string, string | number | boolean | null | undefined>
) {
  if (!query) {
    return ""
  }

  const params = new URLSearchParams()

  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null) {
      continue
    }

    const text = String(value).trim()

    if (!text) {
      continue
    }

    params.set(key, text)
  }

  return params.toString()
}

function readMessage(payload: unknown, fallback: string) {
  if (payload && typeof payload === "object" && !Array.isArray(payload)) {
    const record = payload as Record<string, unknown>

    if (typeof record.message === "string" && record.message.trim()) {
      return record.message
    }

    if (typeof record.error === "string" && record.error.trim()) {
      return record.error
    }
  }

  return fallback
}

export function getBackendBaseUrlForFetch() {
  try {
    return getBackendBaseUrl()
  } catch {
    return ""
  }
}

export async function backendRequest<T = unknown>(
  path: string,
  options: BackendRequestOptions = {}
): Promise<BackendResult<T>> {
  const baseUrl = getBackendBaseUrl()
  const normalizedPath = path.startsWith("/") ? path : `/${path}`
  const queryString = buildQueryString(options.query)
  const url = `${baseUrl}${normalizedPath}${queryString ? `?${queryString}` : ""}`
  const method = options.method ?? "GET"
  const hasBody = options.body !== undefined
  const token = options.auth ? await getAuthToken() : null

  if (options.auth && !token) {
    return {
      ok: false,
      status: 401,
      message: "Please sign in to continue.",
      data: null,
    }
  }

  const requestHeaders: Record<string, string> = {}

  if (hasBody) {
    requestHeaders["Content-Type"] = "application/json"
  }

  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`
  }

  const controller = new AbortController()
  const timeout = setTimeout(
    () => controller.abort(),
    options.timeoutMs ?? 15_000
  )

  try {
    const response = await fetch(url, {
      method,
      headers: Object.keys(requestHeaders).length ? requestHeaders : undefined,
      body: hasBody ? JSON.stringify(options.body) : undefined,
      cache: "no-store",
      signal: controller.signal,
    })

    const text = await response.text().catch(() => "")
    let payload: unknown = null

    if (text) {
      try {
        payload = JSON.parse(text)
      } catch {
        payload = null
      }
    }

    return {
      ok: response.ok,
      status: response.status,
      message: readMessage(
        payload,
        response.ok ? "" : `Request failed with status ${response.status}.`
      ),
      data: (payload as T) ?? null,
    }
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new BackendError("The backend request timed out.", 504)
    }

    throw new BackendError(
      error instanceof Error
        ? error.message
        : "Unable to reach the backend server.",
      502
    )
  } finally {
    clearTimeout(timeout)
  }
}

/**
 * Unwrap payloads shaped like `{ success, data }` while leaving raw objects
 * untouched. `null` means the backend explicitly returned no record.
 */
export function unwrapBackendData<T>(payload: unknown): T | null {
  if (
    payload &&
    typeof payload === "object" &&
    !Array.isArray(payload) &&
    "data" in payload
  ) {
    return ((payload as { data?: T }).data ?? null) as T | null
  }

  return (payload as T) ?? null
}

/**
 * Read a list response from either a raw array endpoint or a `{ data: [] }`
 * wrapped endpoint. Failed requests become an empty list.
 */
export function readBackendList<T = unknown>(
  result: BackendResult<unknown>
): T[] {
  if (!result.ok || !result.data) {
    return []
  }

  if (Array.isArray(result.data)) {
    return result.data as T[]
  }

  if (
    typeof result.data === "object" &&
    "data" in result.data &&
    Array.isArray((result.data as { data?: unknown }).data)
  ) {
    return (result.data as { data: T[] }).data
  }

  return []
}
