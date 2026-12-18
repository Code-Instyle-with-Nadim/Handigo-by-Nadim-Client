import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { Wrench } from "lucide-react"

import { AdminServicesTable } from "@/components/dashboard/admin/services-table"
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header"
import { getAllServices } from "@/lib/admin-data"
import { getRoleMeta, normalizeRole } from "@/lib/roles"
import { getServerSession } from "@/lib/session"

export const metadata: Metadata = {
  title: "Service approval",
  description:
    "Approve or reject technician service listings before they go live on HandiGo!.",
}

export const dynamic = "force-dynamic"

export default async function AdminServicesPage() {
  const session = await getServerSession()
  const user = session?.user

  if (!user) {
    redirect(
      `/sign-in?redirect=${encodeURIComponent("/dashboard/admin/services")}`
    )
  }

  const role = normalizeRole(user.role)

  if (role !== "admin") {
    redirect(getRoleMeta(role).dashboardHref)
  }

  const services = await getAllServices()

  return (
    <>
      <DashboardPageHeader
        icon={Wrench}
        badge="Admin workspace"
        eyebrow="Quality control"
        title="Service approval"
        description="Review every listing technicians submit. Pending services are shown first by default; approve the ones that are ready and reject anything that needs more detail."
      />

      <div className="page-shell py-6 sm:py-8">
        <AdminServicesTable services={services} />
      </div>
    </>
  )
}
