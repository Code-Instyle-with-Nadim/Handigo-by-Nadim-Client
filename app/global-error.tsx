"use client"

import "./globals.css"

import { ErrorFallback } from "@/components/site/error-fallback"

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif",
        }}
      >
        <title>Something went wrong · HandiGo!</title>
        <div
          style={{
            minHeight: "100vh",
            display: "grid",
            placeItems: "center",
            background: "var(--background)",
            color: "var(--foreground)",
          }}
        >
          <ErrorFallback error={error} retry={retry} />
        </div>
      </body>
    </html>
  )
}
