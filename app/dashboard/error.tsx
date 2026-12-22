"use client"

import { ErrorFallback } from "@/components/site/error-fallback"

export default function DashboardError({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  return (
    <ErrorFallback
      error={error}
      retry={retry}
      homeHref="/dashboard"
      homeLabel="Back to dashboard"
      compact
    />
  )
}
