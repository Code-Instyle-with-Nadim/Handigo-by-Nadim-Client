import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { ArrowRight, LayoutDashboard, Search } from "lucide-react"

import { CustomerOverview } from "@/components/dashboard/customer/overview"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { getCustomerBookings } from "@/lib/customer-bookings"
import { getRoleMeta, normalizeRole } from "@/lib/roles"
import { getServerSession } from "@/lib/session"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Customer overview",
  description:
    "A quick snapshot of your repair requests, active jobs, completed work and upcoming payments.",
}

export const dynamic = "force-dynamic"

export default async function CustomerOverviewPage() {
  const session = await getServerSession()
  const user = session?.user

  if (!user) {
    redirect(`/sign-in?redirect=${encodeURIComponent("/dashboard/customer")}`)
  }

  const role = normalizeRole(user.role)

  if (role !== "customer") {
    redirect(getRoleMeta(role).dashboardHref)
  }

  const bookings = await getCustomerBookings(user)
  const firstName = user.name?.trim().split(/\s+/)[0] ?? ""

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
              <LayoutDashboard className="size-3" />
              Customer workspace
            </Badge>

            <Link
              href="/services"
              className={cn(
                buttonVariants({ variant: "default" }),
                "h-10 rounded-xl bg-[linear-gradient(135deg,#2f6df6_0%,#1e56e0_56%,#173fb8_100%)] px-4 text-[12px] font-semibold text-white shadow-[0_14px_28px_-14px_rgba(37,99,235,0.9)] transition-all hover:brightness-110 focus-visible:ring-3 focus-visible:ring-primary/35"
              )}
            >
              <Search className="size-4" />
              Browse services
            </Link>
          </div>

          <div className="mt-5 max-w-3xl">
            <p className="text-[10px] font-bold tracking-[0.18em] text-primary uppercase">
              Overview
            </p>
            <h1 className="display-title mt-2 text-[2rem] leading-[1.05] sm:text-[2.5rem]">
              Welcome back{firstName ? `, ${firstName}` : ""}
            </h1>
            <p className="mt-2.5 max-w-2xl text-[12.5px] leading-relaxed text-muted-foreground">
              A quick snapshot of your repair requests, active jobs and
              completed work. Jump into your bookings whenever you need the
              details.
            </p>
          </div>
        </div>
      </section>

      <div className="page-shell py-6 sm:py-8">
        <CustomerOverview bookings={bookings} />

        <p className="mt-5 flex flex-wrap items-center gap-1.5 text-[10.5px] text-muted-foreground">
          Something new to fix?
          <Link
            href="/services"
            className="inline-flex items-center gap-1 font-semibold text-primary underline-offset-4 hover:underline"
          >
            Find a technician
            <ArrowRight className="size-3" />
          </Link>
        </p>
      </div>
    </>
  )
}
