import { headers } from "next/headers"

/**
 * Reconstruct the public origin used for Stripe's success/cancel redirects.
 * Prefers the forwarded host headers (correct behind Vercel/proxies), then the
 * configured auth URL, then localhost.
 */
export async function getAppOrigin() {
  const headerStore = await headers()
  const host = (headerStore.get("x-forwarded-host") ?? headerStore.get("host"))
    ?.split(",")[0]
    ?.trim()

  if (host) {
    const forwardedProtocol = headerStore.get("x-forwarded-proto")
    const protocol =
      forwardedProtocol?.split(",")[0]?.trim() ||
      (host.startsWith("localhost") || host.startsWith("127.")
        ? "http"
        : "https")

    return `${protocol}://${host}`
  }

  const configuredOrigin =
    process.env.NEXT_PUBLIC_BETTER_AUTH_URL ?? process.env.BETTER_AUTH_URL

  return (configuredOrigin || "http://localhost:3000").replace(/\/$/, "")
}
