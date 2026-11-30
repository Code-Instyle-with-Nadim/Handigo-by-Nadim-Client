import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { ArrowRight, CalendarCheck2, ReceiptText } from "lucide-react"

import { CustomerPaymentsTable } from "@/components/dashboard/customer/payments-table"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { getCustomerPayments } from "@/lib/customer-payments"
import { getRoleMeta, normalizeRole } from "@/lib/roles"
import { getServerSession } from "@/lib/session"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Payment history",
  description:
    "Review every completed payment, service, technician and Stripe transaction ID in one place.",
}

export const dynamic = "force-dynamic"

export default async function CustomerPaymentsPage() {
  const session = await getServerSession()
  const user = session?.user

  if (!user) {
    redirect(
      `/sign-in?redirect=${encodeURIComponent("/dashboard/customer/payments")}`
    )
  }

  const role = normalizeRole(user.role)

  if (role !== "customer") {
    redirect(getRoleMeta(role).dashboardHref)
  }

  const payments = await getCustomerPayments(user)

  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-border/70">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-20 bg-[radial-gradient(75%_120%_at_88%_0%,#e5efff_0%,rgba(246,248,252,0)_66%)] dark:bg-[radial-gradient(75%_120%_at_88%_0%,#0b2a52_0%,rgba(7,20,38,0)_66%)]"
        />
        <div
          aria-hidden="true"
          className="brand-grid absolute inset-0 -z-10 opacity-50"
        />

        <div className="page-shell py-6 sm:py-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Badge
              variant="outline"
              className="h-6 gap-1.5 rounded-full border-primary/20 bg-primary/10 px-2.5 text-[9.5px] font-bold tracking-[0.08em] text-primary uppercase"
            >
              <ReceiptText className="size-3" />
              Billing &amp; receipts
            </Badge>

            <Link
              href="/dashboard/customer/bookings"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-10 rounded-xl border-border/70 bg-card/80 px-4 text-[12px] font-semibold shadow-[0_12px_28px_-24px_rgba(7,26,51,0.6)] hover:border-primary/25 hover:bg-brand-soft hover:text-primary"
              )}
            >
              <CalendarCheck2 className="size-4" />
              My bookings
            </Link>
          </div>

          <div className="mt-5 max-w-3xl">
            <p className="text-[10px] font-bold tracking-[0.18em] text-primary uppercase">
              Payment history
            </p>
            <h1 className="display-title mt-2 text-[2rem] leading-[1.05] sm:text-[2.5rem]">
              Payments
            </h1>
            <p className="mt-2.5 max-w-2xl text-[12.5px] leading-relaxed text-muted-foreground">
              Every completed payment, collected in one tidy record. Check the
              service, technician, amount and Stripe transaction ID whenever you
              need a receipt.
            </p>
          </div>
        </div>
      </section>

      <div className="page-shell py-6 sm:py-8">
        <CustomerPaymentsTable payments={payments} />

        <p className="mt-5 flex flex-wrap items-center gap-1.5 text-[10.5px] text-muted-foreground">
          Looking for a booking that is not listed?
          <Link
            href="/dashboard/customer/bookings"
            className="inline-flex items-center gap-1 font-semibold text-primary underline-offset-4 hover:underline"
          >
            Check your bookings
            <ArrowRight className="size-3" />
          </Link>
        </p>
      </div>
    </>
  )
}
