"use client"

import { useEffect } from "react"
import Link from "next/link"
import { ArrowLeft, Home, RotateCcw, TriangleAlert, Wrench } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

function getErrorDigest(error: unknown) {
  if (error && typeof error === "object" && "digest" in error) {
    const digest = (error as { digest?: unknown }).digest

    if (typeof digest === "string" && digest.trim()) {
      return digest.trim()
    }
  }

  return ""
}

export function ErrorFallback({
  error,
  retry,
  homeHref = "/",
  homeLabel = "Back to home",
  compact = false,
}: {
  error: unknown
  retry: () => void
  homeHref?: string
  homeLabel?: string
  compact?: boolean
}) {
  useEffect(() => {
    console.error("HandiGo! error boundary caught an error:", error)
  }, [error])

  const digest = getErrorDigest(error)

  return (
    <section
      className={cn(
        "page-shell flex flex-col items-center justify-center text-center",
        compact ? "min-h-[55vh] py-12" : "min-h-[70vh] py-16"
      )}
    >
      <span className="relative grid size-16 place-items-center rounded-[1.35rem] bg-primary/10 text-primary ring-1 ring-primary/15">
        <Wrench className="size-7" />
        <span className="absolute -right-1.5 -bottom-1.5 grid size-7 place-items-center rounded-full bg-amber-500 text-white shadow-sm ring-4 ring-background">
          <TriangleAlert className="size-3.5" />
        </span>
      </span>

      <p className="mt-5 text-[10px] font-bold tracking-[0.18em] text-primary uppercase">
        Something went wrong
      </p>
      <h1 className="display-title mt-2 max-w-xl text-3xl leading-tight sm:text-4xl">
        We hit an unexpected snag.
      </h1>
      <p className="mt-3 max-w-md text-[12.5px] leading-relaxed text-muted-foreground">
        This part of HandiGo! ran into a problem while loading. Nothing you
        saved was affected — give it another try, or head back to a familiar
        page.
      </p>

      {digest ? (
        <p className="mt-3 rounded-full border border-border/70 bg-muted/40 px-3 py-1 font-mono text-[10px] text-muted-foreground">
          Error ID: {digest}
        </p>
      ) : null}

      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <Button
          type="button"
          onClick={() => retry()}
          className="h-10 gap-1.5 rounded-xl bg-[linear-gradient(135deg,#2f6df6_0%,#1e56e0_56%,#173fb8_100%)] px-4 text-[12px] font-semibold text-white shadow-[0_14px_28px_-14px_rgba(37,99,235,0.9)] transition-all hover:brightness-110 focus-visible:ring-3 focus-visible:ring-primary/35"
        >
          <RotateCcw className="size-4" />
          Try again
        </Button>
        <Link
          href={homeHref}
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-10 rounded-xl px-4 text-[12px] font-semibold"
          )}
        >
          {homeHref === "/" ? (
            <Home className="size-4" />
          ) : (
            <ArrowLeft className="size-4" />
          )}
          {homeLabel}
        </Link>
      </div>
    </section>
  )
}
