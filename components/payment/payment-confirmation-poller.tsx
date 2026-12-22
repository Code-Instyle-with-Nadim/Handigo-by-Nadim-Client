"use client"

import { useEffect, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Loader2, RefreshCw, ShieldCheck } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const POLL_INTERVAL_MS = 2500
const MAX_POLL_ATTEMPTS = 8

/**
 * The Express backend stores a payment only when Stripe's webhook arrives, so
 * the success page can briefly render before the receipt exists. Refresh the
 * server component a few times until the payment shows up, then let the
 * customer retry manually.
 */
export function PaymentConfirmationPoller() {
  const router = useRouter()
  const [attempts, setAttempts] = useState(0)
  const [isRefreshing, startTransition] = useTransition()
  const exhausted = attempts >= MAX_POLL_ATTEMPTS

  useEffect(() => {
    if (exhausted) {
      return
    }

    const timer = window.setInterval(() => {
      setAttempts((current) => current + 1)
      router.refresh()
    }, POLL_INTERVAL_MS)

    return () => window.clearInterval(timer)
  }, [exhausted, router])

  function handleRefresh() {
    startTransition(() => {
      router.refresh()
    })
  }

  const progress = Math.min(
    100,
    Math.round((attempts / MAX_POLL_ATTEMPTS) * 100)
  )

  return (
    <div>
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-xl ring-1",
            exhausted
              ? "bg-amber-500/10 text-amber-600 ring-amber-500/20 dark:text-amber-300"
              : "bg-primary/10 text-primary ring-primary/15"
          )}
        >
          {exhausted ? (
            <ShieldCheck className="size-5" />
          ) : (
            <Loader2 className="size-5 animate-spin" />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[12.5px] font-semibold">
            {exhausted
              ? "Still waiting for Stripe's confirmation"
              : "Confirming your payment with Stripe…"}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
            {exhausted
              ? "This can occasionally take a little longer. Press refresh in a moment or open your bookings — the receipt will appear as soon as the webhook lands."
              : "We are checking automatically for the receipt saved by our webhook. Your amount and transaction ID will appear here the moment it is confirmed."}
          </p>
        </div>
      </div>

      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-500",
            exhausted ? "bg-amber-500" : "bg-primary"
          )}
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[10px] font-semibold tracking-[0.08em] text-muted-foreground/80 uppercase">
          Check {Math.min(attempts, MAX_POLL_ATTEMPTS)} of {MAX_POLL_ATTEMPTS}
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="h-8 gap-1.5 rounded-xl px-3 text-[11px] font-semibold"
        >
          <RefreshCw
            className={cn("size-3.5", isRefreshing && "animate-spin")}
          />
          {isRefreshing ? "Refreshing…" : "Refresh status"}
        </Button>
      </div>
    </div>
  )
}
