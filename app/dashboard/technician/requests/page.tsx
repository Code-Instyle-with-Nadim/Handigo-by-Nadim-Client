import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { ClipboardList, Wrench } from "lucide-react"

import { TechnicianRequestsTable } from "@/components/dashboard/technician/requests-table"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { getRoleMeta, normalizeRole } from "@/lib/roles"
import { getServerSession } from "@/lib/session"
import { getTechnicianBookings } from "@/lib/technician-bookings"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Manage requests",
  description:
    "Review new booking requests, accept the jobs you can attend, start work, and mark jobs completed with the final amount.",
}

export const dynamic = "force-dynamic"

export default async function TechnicianRequestsPage() {
  const session = await getServerSession()
  const user = session?.user

  if (!user) {
    redirect(
      `/sign-in?redirect=${encodeURIComponent(
        "/dashboard/technician/requests"
      )}`
    )
  }

  const role = normalizeRole(user.role)

  if (role !== "technician") {
    redirect(getRoleMeta(role).dashboardHref)
  }

  const bookings = await getTechnicianBookings(user)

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
              <ClipboardList className="size-3" />
              Technician workspace
            </Badge>

            <Link
              href="/dashboard/technician/my-services"
              className={cn(
                buttonVariants({ variant: "default" }),
                "h-10 rounded-xl bg-[linear-gradient(135deg,#2f6df6_0%,#1e56e0_56%,#173fb8_100%)] px-4 text-[12px] font-semibold text-white shadow-[0_14px_28px_-14px_rgba(37,99,235,0.9)] transition-all hover:brightness-110 focus-visible:ring-3 focus-visible:ring-primary/35"
              )}
            >
              <Wrench className="size-4" />
              My services
            </Link>
          </div>

          <div className="mt-5 max-w-3xl">
            <p className="text-[10px] font-bold tracking-[0.18em] text-primary uppercase">
              Request queue
            </p>
            <h1 className="display-title mt-2 text-[2rem] leading-[1.05] sm:text-[2.5rem]">
              Manage requests
            </h1>
            <p className="mt-2.5 max-w-2xl text-[12.5px] leading-relaxed text-muted-foreground">
              Every customer booking for your services lands here. Accept the
              jobs you can attend, start the work on the day, and mark the job
              completed with the final amount when it is finished.
            </p>
          </div>
        </div>
      </section>

      <div className="page-shell py-6 sm:py-8">
        <TechnicianRequestsTable bookings={bookings} />
      </div>
    </>
  )
}
