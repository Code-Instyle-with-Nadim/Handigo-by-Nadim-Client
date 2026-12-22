import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  BadgeCheck,
  CalendarCheck2,
  Check,
  CreditCard,
  Search,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type PaymentStatus = "success" | "cancel"

type PaymentStatusPageProps = {
  params: Promise<{ status: string }>
}

function parseStatus(value: string): PaymentStatus | null {
  return value === "success" || value === "cancel" ? value : null
}

export function generateStaticParams() {
  return [{ status: "success" }, { status: "cancel" }]
}

export const dynamicParams = false

export async function generateMetadata({
  params,
}: PaymentStatusPageProps): Promise<Metadata> {
  const status = parseStatus((await params).status)

  if (!status) {
    return { title: "Payment" }
  }

  const isSuccess = status === "success"

  return {
    title: isSuccess ? "Payment successful" : "Payment cancelled",
    description: isSuccess
      ? "Your HandiGo! payment was received. We are confirming it with your booking now."
      : "Your HandiGo! checkout was cancelled. No payment was taken.",
    robots: {
      index: false,
      follow: false,
    },
  }
}

export default async function PaymentStatusPage({
  params,
}: PaymentStatusPageProps) {
  const status = parseStatus((await params).status)

  if (!status) {
    notFound()
  }

  const isSuccess = status === "success"
  const details = isSuccess
    ? [
        "Stripe has received your payment.",
        "Your booking is marked as paid as soon as Stripe's confirmation reaches us — usually within a few seconds.",
        "The technician can then see that the work has been settled.",
      ]
    : [
        "No charge was made to your card.",
        "Your booking and technician details were not changed.",
        "You can return to your bookings and try payment again whenever you are ready.",
      ]

  return (
    <section className="relative isolate overflow-hidden border-b border-border/70">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-[radial-gradient(85%_120%_at_50%_0%,#e5efff_0%,rgba(246,248,252,0)_70%)] dark:bg-[radial-gradient(85%_120%_at_50%_0%,#0b2a52_0%,rgba(7,20,38,0)_70%)]"
      />
      <div
        aria-hidden="true"
        className="brand-grid absolute inset-0 -z-10 opacity-60"
      />

      <div className="page-shell py-14 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <Badge
            variant="outline"
            className={cn(
              "h-6 gap-1.5 rounded-full px-2.5 text-[9.5px] font-bold tracking-[0.08em] uppercase",
              isSuccess
                ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                : "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300"
            )}
          >
            {isSuccess ? (
              <Sparkles className="size-3" />
            ) : (
              <CreditCard className="size-3" />
            )}
            {isSuccess ? "Payment received" : "Checkout cancelled"}
          </Badge>

          <span
            className={cn(
              "mx-auto mt-6 grid size-20 place-items-center rounded-[1.75rem] ring-1",
              isSuccess
                ? "bg-emerald-500/10 text-emerald-600 ring-emerald-500/20 dark:text-emerald-300"
                : "bg-amber-500/10 text-amber-600 ring-amber-500/20 dark:text-amber-300"
            )}
          >
            {isSuccess ? (
              <BadgeCheck className="size-10" strokeWidth={1.8} />
            ) : (
              <XCircle className="size-10" strokeWidth={1.8} />
            )}
          </span>

          <h1 className="display-title mt-6 text-[2.3rem] leading-[1.05] tracking-[-0.05em] sm:text-5xl">
            {isSuccess ? (
              <>
                Payment <span className="text-brand-gradient">received!</span>
              </>
            ) : (
              <>
                Payment{" "}
                <span className="text-amber-600 dark:text-amber-300">
                  cancelled.
                </span>
              </>
            )}
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-[13px] leading-relaxed text-muted-foreground">
            {isSuccess
              ? "Thank you — Stripe has accepted your payment. We are confirming it with your booking now; it can take a few seconds before the booking shows as Paid."
              : "Nothing to worry about — your checkout was cancelled before any payment was taken. Your booking is still waiting for you."}
          </p>

          <div className="mx-auto mt-8 max-w-xl rounded-2xl border border-border/70 bg-card/80 p-5 text-left shadow-[0_24px_60px_-50px_rgba(7,26,51,0.65)] backdrop-blur">
            <p className="flex items-center gap-2 text-[10px] font-bold tracking-[0.16em] text-primary uppercase">
              {isSuccess ? (
                <ShieldCheck className="size-3.5" />
              ) : (
                <CreditCard className="size-3.5" />
              )}
              {isSuccess ? "What happens next" : "Your booking is safe"}
            </p>

            <ul className="mt-4 space-y-3">
              {details.map((detail) => (
                <li
                  key={detail}
                  className="flex items-start gap-2.5 text-[12px] leading-relaxed text-muted-foreground"
                >
                  <span
                    className={cn(
                      "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full",
                      isSuccess
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300"
                        : "bg-amber-500/10 text-amber-600 dark:text-amber-300"
                    )}
                  >
                    <Check className="size-3" strokeWidth={2.5} />
                  </span>
                  {detail}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 flex flex-col justify-center gap-2.5 sm:flex-row">
            <Link
              href="/dashboard/customer/bookings"
              className={cn(
                buttonVariants({ variant: "default" }),
                "h-11 rounded-xl bg-[linear-gradient(135deg,#2f6df6_0%,#1e56e0_56%,#173fb8_100%)] px-5 text-[12.5px] font-semibold text-white shadow-[0_14px_28px_-14px_rgba(37,99,235,0.9)] transition-all hover:brightness-110 focus-visible:ring-3 focus-visible:ring-primary/35"
              )}
            >
              <CalendarCheck2 className="size-4" />
              {isSuccess ? "View my bookings" : "Back to my bookings"}
            </Link>
            <Link
              href="/services"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-11 rounded-xl px-5 text-[12.5px] font-semibold"
              )}
            >
              <Search className="size-4" />
              Browse services
            </Link>
          </div>

          <p className="mx-auto mt-5 max-w-md text-[10.5px] leading-relaxed text-muted-foreground">
            {isSuccess
              ? "If your booking still shows Unpaid after a few seconds, refresh the bookings page. Payment is securely handled by Stripe."
              : "Changed your mind? Open My bookings and press Pay now whenever you are ready to try again."}
          </p>
        </div>
      </div>
    </section>
  )
}
