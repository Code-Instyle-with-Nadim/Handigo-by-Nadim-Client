import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { format, parseISO } from "date-fns"
import {
  ArrowLeft,
  BadgeCheck,
  CalendarCheck2,
  Check,
  CreditCard,
  ReceiptText,
  Search,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react"

import { PaymentConfirmationPoller } from "@/components/payment/payment-confirmation-poller"
import { TransactionId } from "@/components/payment/transaction-id"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { getPaymentByCheckoutSession } from "@/lib/customer-payments"
import type { PaymentRecord } from "@/lib/dashboard-types"
import { formatPrice } from "@/lib/format"
import { getRoleMeta, normalizeRole } from "@/lib/roles"
import { getServerSession } from "@/lib/session"
import { cn } from "@/lib/utils"

type PaymentStatus = "success" | "cancel"

type PaymentStatusPageProps = {
  params: Promise<{ status: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export const dynamic = "force-dynamic"

function parseStatus(value: string): PaymentStatus | null {
  return value === "success" || value === "cancel" ? value : null
}

function readSessionId(value: string | string[] | undefined) {
  const raw = (Array.isArray(value) ? value[0] : value)?.trim() ?? ""

  if (!raw || raw.length > 255 || /[\s\u0000-\u001f]/.test(raw)) {
    return ""
  }

  return raw
}

const DHAKA_DATE_TIME = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Dhaka",
})

function formatPaymentDate(value: string) {
  if (!value) {
    return "Just now"
  }

  const date = parseISO(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return `${DHAKA_DATE_TIME.format(date)} (Dhaka time)`
}

function bookingReference(bookingId: string) {
  if (!bookingId) {
    return "Not available"
  }

  return `#${bookingId.slice(-6).toUpperCase()}`
}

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
      ? "Your HandiGo! payment was received. View your receipt with the amount paid and transaction ID."
      : "Your HandiGo! checkout was cancelled. No payment was taken.",
    robots: {
      index: false,
      follow: false,
    },
  }
}

function ReceiptPanel({ payment }: { payment: PaymentRecord }) {
  return (
    <div className="mx-auto mt-8 max-w-xl rounded-2xl border border-border/70 bg-card/85 p-5 text-left shadow-[0_24px_60px_-50px_rgba(7,26,51,0.65)] backdrop-blur">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[9.5px] font-bold tracking-[0.16em] text-muted-foreground/70 uppercase">
            Amount paid
          </p>
          <p className="mt-1 font-display text-[2.25rem] leading-none font-semibold tabular-nums">
            {formatPrice(payment.amount)}
          </p>
        </div>
        <Badge
          variant="outline"
          className="h-6 gap-1.5 rounded-full border-emerald-500/25 bg-emerald-500/10 px-2.5 text-[9.5px] font-bold tracking-[0.08em] text-emerald-700 uppercase dark:text-emerald-300"
        >
          <ShieldCheck className="size-3" />
          Paid via Stripe
        </Badge>
      </div>

      <div className="mt-4">
        <p className="text-[9.5px] font-bold tracking-[0.16em] text-muted-foreground/70 uppercase">
          Transaction ID
        </p>
        <div className="mt-1.5">
          <TransactionId value={payment.transactionId || payment.id} />
        </div>
      </div>

      <dl className="mt-4 grid gap-3 border-t border-border/60 pt-4 sm:grid-cols-2">
        <div className="min-w-0">
          <dt className="text-[9.5px] font-bold tracking-[0.14em] text-muted-foreground/70 uppercase">
            Service
          </dt>
          <dd className="mt-1 truncate text-[12px] font-semibold">
            {payment.serviceTitle}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[9.5px] font-bold tracking-[0.14em] text-muted-foreground/70 uppercase">
            Technician
          </dt>
          <dd className="mt-1 truncate text-[12px] font-semibold">
            {payment.technicianName}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[9.5px] font-bold tracking-[0.14em] text-muted-foreground/70 uppercase">
            Paid on
          </dt>
          <dd className="mt-1 text-[12px] font-semibold">
            {formatPaymentDate(payment.paidAt)}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[9.5px] font-bold tracking-[0.14em] text-muted-foreground/70 uppercase">
            Booking reference
          </dt>
          <dd className="mt-1 font-mono text-[12px] font-semibold">
            {bookingReference(payment.bookingId)}
          </dd>
        </div>
      </dl>

      <p className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] px-3 py-2.5 text-[10.5px] leading-relaxed text-muted-foreground">
        <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
        Confirmed by Stripe webhook. Your booking is marked as paid and this
        receipt is stored in your payment history.
      </p>
    </div>
  )
}

function PendingPanel() {
  return (
    <div className="mx-auto mt-8 max-w-xl rounded-2xl border border-border/70 bg-card/85 p-5 text-left shadow-[0_24px_60px_-50px_rgba(7,26,51,0.65)] backdrop-blur">
      <PaymentConfirmationPoller />
      <p className="mt-4 flex items-start gap-2 rounded-xl border border-border/60 bg-muted/30 px-3 py-2.5 text-[10.5px] leading-relaxed text-muted-foreground">
        <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-primary" />
        Payment is securely handled by Stripe. We never store card details on
        HandiGo!.
      </p>
    </div>
  )
}

function NoticePanel({
  title,
  description,
  actionHref,
  actionLabel,
  icon: Icon,
}: {
  title: string
  description: string
  actionHref: string
  actionLabel: string
  icon: typeof ShieldCheck
}) {
  return (
    <div className="mx-auto mt-8 max-w-xl rounded-2xl border border-border/70 bg-card/85 p-5 text-left shadow-[0_24px_60px_-50px_rgba(7,26,51,0.65)] backdrop-blur">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15">
          <Icon className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[12.5px] font-semibold">{title}</p>
          <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>
      </div>
      <Link
        href={actionHref}
        className={cn(
          buttonVariants({ variant: "outline" }),
          "mt-4 h-10 rounded-xl px-4 text-[12px] font-semibold"
        )}
      >
        {actionLabel}
      </Link>
    </div>
  )
}

export default async function PaymentStatusPage({
  params,
  searchParams,
}: PaymentStatusPageProps) {
  const status = parseStatus((await params).status)

  if (!status) {
    notFound()
  }

  const isSuccess = status === "success"
  const sessionId = isSuccess
    ? readSessionId((await searchParams).session_id)
    : ""
  const session = await getServerSession()
  const user = session?.user ?? null
  const role = user ? normalizeRole(user.role) : null
  const payment =
    isSuccess && sessionId && role === "customer"
      ? await getPaymentByCheckoutSession(sessionId)
      : null

  const currentPath = sessionId
    ? `/payment/success?session_id=${encodeURIComponent(sessionId)}`
    : "/payment/success"
  const signInHref = `/sign-in?redirect=${encodeURIComponent(currentPath)}`
  const dashboardHref = role ? getRoleMeta(role).dashboardHref : "/dashboard"

  const cancelDetails = [
    "No charge was made to your card.",
    "Your booking and technician details were not changed.",
    "You can return to your bookings and try payment again whenever you are ready.",
  ]

  const badgeLabel = isSuccess
    ? payment
      ? "Payment confirmed"
      : "Payment received"
    : "Checkout cancelled"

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
            {badgeLabel}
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
              ? payment
                ? "Thank you — Stripe confirmed your payment and your receipt is ready below."
                : role === "customer" && sessionId
                  ? "Thank you — Stripe accepted your payment. We are waiting for the webhook confirmation to save your receipt."
                  : "Thank you — Stripe has accepted your payment. Your receipt will be saved as soon as its confirmation reaches us."
              : "Nothing to worry about — your checkout was cancelled before any payment was taken. Your booking is still waiting for you."}
          </p>

          {isSuccess ? (
            payment ? (
              <ReceiptPanel payment={payment} />
            ) : role === "customer" && sessionId ? (
              <PendingPanel />
            ) : !user ? (
              <NoticePanel
                title="Sign in to view your receipt"
                description="Use the customer account you checked out with to see the amount paid and transaction ID for this payment. The checkout session stays linked to your account."
                actionHref={signInHref}
                actionLabel="Sign in to view receipt"
                icon={ShieldCheck}
              />
            ) : role !== "customer" ? (
              <NoticePanel
                title="Receipts are available to customers"
                description="This checkout was completed from a customer account. Sign in with that customer account to view its amount and transaction ID, or return to your workspace."
                actionHref={dashboardHref}
                actionLabel="Go to my dashboard"
                icon={ReceiptText}
              />
            ) : (
              <NoticePanel
                title="Checkout session missing"
                description="This link does not include a checkout session reference, so we cannot pull up a specific receipt here. All confirmed payments appear in your payment history."
                actionHref="/dashboard/customer/payments"
                actionLabel="Open payment history"
                icon={ReceiptText}
              />
            )
          ) : (
            <div className="mx-auto mt-8 max-w-xl rounded-2xl border border-border/70 bg-card/85 p-5 text-left shadow-[0_24px_60px_-50px_rgba(7,26,51,0.65)] backdrop-blur">
              <p className="flex items-center gap-2 text-[10px] font-bold tracking-[0.16em] text-amber-700 uppercase dark:text-amber-300">
                <CreditCard className="size-3.5" />
                Your booking is safe
              </p>

              <ul className="mt-4 space-y-3">
                {cancelDetails.map((detail) => (
                  <li
                    key={detail}
                    className="flex items-start gap-2.5 text-[12px] leading-relaxed text-muted-foreground"
                  >
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-300">
                      <Check className="size-3" strokeWidth={2.5} />
                    </span>
                    {detail}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-8 flex flex-col justify-center gap-2.5 sm:flex-row">
            {isSuccess ? (
              <>
                <Link
                  href="/dashboard/customer/bookings"
                  className={cn(
                    buttonVariants({ variant: "default" }),
                    "h-11 rounded-xl bg-[linear-gradient(135deg,#2f6df6_0%,#1e56e0_56%,#173fb8_100%)] px-5 text-[12.5px] font-semibold text-white shadow-[0_14px_28px_-14px_rgba(37,99,235,0.9)] transition-all hover:brightness-110 focus-visible:ring-3 focus-visible:ring-primary/35"
                  )}
                >
                  <ArrowLeft className="size-4" />
                  Back to my bookings
                </Link>
                <Link
                  href="/dashboard/customer/payments"
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "h-11 rounded-xl px-5 text-[12.5px] font-semibold"
                  )}
                >
                  <ReceiptText className="size-4" />
                  Payment history
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/dashboard/customer/bookings"
                  className={cn(
                    buttonVariants({ variant: "default" }),
                    "h-11 rounded-xl bg-[linear-gradient(135deg,#2f6df6_0%,#1e56e0_56%,#173fb8_100%)] px-5 text-[12.5px] font-semibold text-white shadow-[0_14px_28px_-14px_rgba(37,99,235,0.9)] transition-all hover:brightness-110 focus-visible:ring-3 focus-visible:ring-primary/35"
                  )}
                >
                  <CalendarCheck2 className="size-4" />
                  Try Again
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
              </>
            )}
          </div>

          <p className="mx-auto mt-5 max-w-md text-[10.5px] leading-relaxed text-muted-foreground">
            {isSuccess
              ? "If your booking still shows Unpaid after a minute, open My bookings and refresh the page. Payment is securely handled by Stripe."
              : "Changed your mind? Open My bookings and press Pay now whenever you are ready to try again."}
          </p>
        </div>
      </div>
    </section>
  )
}
