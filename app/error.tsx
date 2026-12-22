"use client"

import { ErrorFallback } from "@/components/site/error-fallback"

export default function AppError({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  return <ErrorFallback error={error} retry={retry} />
}
