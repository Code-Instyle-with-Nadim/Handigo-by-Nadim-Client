import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { ArrowRight, ShieldCheck } from "lucide-react"

import { AdminOverviewPanel } from "@/components/dashboard/admin/overview"
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header"
import { buttonVariants } from "@/components/ui/button"
import { getAdminOverview } from "@/lib/admin-data"
import { getRoleMeta, normalizeRole } from "@/lib/roles"
import { getServerSession } from "@/lib/session"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Admin dashboard",
  description:
    "Monitor users, technicians, pending service approvals, bookings and platform revenue from one admin workspace.",
}

export const dynamic = "force-dynamic"

export default async function AdminPage() {
  const session = await getServerSession()
  const user = session?.user

  if (!user) {
    redirect(`/sign-in?redirect=${encodeURIComponent("/dashboard/admin")}`)
  }

  const role = normalizeRole(user.role)

  if (role !== "admin") {
    redirect(getRoleMeta(role).dashboardHref)
  }

  const overview = await getAdminOverview()

  return (
    <>
      <DashboardPageHeader
        icon={ShieldCheck}
        badge="Admin workspace"
        eyebrow="Platform overview"
        title="Admin dashboard"
        description="Keep an eye on the people, services and jobs that keep HandiGo! moving. Start with the service review queue, then jump into any account or booking."
        action={
          <Link
            href="/dashboard/admin/services"
            className={cn(
              buttonVariants({ variant: "default" }),
              "h-10 rounded-xl bg-[linear-gradient(135deg,#2f6df6_0%,#1e56e0_56%,#173fb8_100%)] px-4 text-[12px] font-semibold text-white shadow-[0_14px_28px_-14px_rgba(37,99,235,0.9)] transition-all hover:brightness-110 focus-visible:ring-3 focus-visible:ring-primary/35"
            )}
          >
            Review queue
            <ArrowRight className="size-4" />
          </Link>
        }
      />

      <div className="page-shell py-6 sm:py-8">
        <AdminOverviewPanel overview={overview} />
      </div>
    </>
  )
}
