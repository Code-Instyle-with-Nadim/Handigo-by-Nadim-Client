import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { Users } from "lucide-react"

import { AdminUsersTable } from "@/components/dashboard/admin/users-table"
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header"
import { getAllUsers } from "@/lib/admin-data"
import { getRoleMeta, normalizeRole } from "@/lib/roles"
import { getServerSession } from "@/lib/session"

export const metadata: Metadata = {
  title: "Manage users",
  description:
    "Review every HandiGo! account and update customer, technician or admin access.",
}

export const dynamic = "force-dynamic"

export default async function AdminUsersPage() {
  const session = await getServerSession()
  const user = session?.user

  if (!user) {
    redirect(
      `/sign-in?redirect=${encodeURIComponent("/dashboard/admin/users")}`
    )
  }

  const role = normalizeRole(user.role)

  if (role !== "admin") {
    redirect(getRoleMeta(role).dashboardHref)
  }

  const users = await getAllUsers()

  return (
    <>
      <DashboardPageHeader
        icon={Users}
        badge="Admin workspace"
        eyebrow="People & access"
        title="Manage users"
        description="Every customer, technician and admin account in one place. Change a role when someone joins the technician team or needs admin access. Your own role is locked."
      />

      <div className="page-shell py-6 sm:py-8">
        <AdminUsersTable users={users} currentUserId={String(user.id)} />
      </div>
    </>
  )
}
