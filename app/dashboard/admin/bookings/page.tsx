import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { CalendarDays } from "lucide-react"

import { AdminBookingsTable } from "@/components/dashboard/admin/bookings-table"
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header"
import { getAllBookings } from "@/lib/admin-data"
import { getRoleMeta, normalizeRole } from "@/lib/roles"
import { getServerSession } from "@/lib/session"

export const metadata: Metadata = {
  title: "All bookings",
  description:
    "A read-only view of every booking on HandiGo!, with status and payment filters.",
}

export const dynamic = "force-dynamic"

export default async function AdminBookingsPage() {
  const session = await getServerSession()
  const user = session?.user

  if (!user) {
    redirect(
      `/sign-in?redirect=${encodeURIComponent("/dashboard/admin/bookings")}`
    )
  }

  const role = normalizeRole(user.role)

  if (role !== "admin") {
    redirect(getRoleMeta(role).dashboardHref)
  }

  const bookings = await getAllBookings()

  return (
    <>
      <DashboardPageHeader
        icon={CalendarDays}
        badge="Admin workspace"
        eyebrow="Platform activity"
        title="All bookings"
        description="Every customer request, from first contact to completed work. Filter by status to spot jobs that need attention. This view is read-only."
      />

      <div className="page-shell py-6 sm:py-8">
        <AdminBookingsTable bookings={bookings} />
      </div>
    </>
  )
}
