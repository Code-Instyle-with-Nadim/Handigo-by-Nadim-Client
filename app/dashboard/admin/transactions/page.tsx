import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { ReceiptText } from "lucide-react"

import { AdminTransactionsTable } from "@/components/dashboard/admin/transactions-table"
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header"
import { getAllPayments } from "@/lib/admin-data"
import { getRoleMeta, normalizeRole } from "@/lib/roles"
import { getServerSession } from "@/lib/session"

export const metadata: Metadata = {
  title: "Transactions",
  description:
    "Every payment on HandiGo! with total revenue, customers, technicians and transaction IDs.",
}

export const dynamic = "force-dynamic"

export default async function AdminTransactionsPage() {
  const session = await getServerSession()
  const user = session?.user

  if (!user) {
    redirect(
      `/sign-in?redirect=${encodeURIComponent("/dashboard/admin/transactions")}`
    )
  }

  const role = normalizeRole(user.role)

  if (role !== "admin") {
    redirect(getRoleMeta(role).dashboardHref)
  }

  const { payments, totalRevenue } = await getAllPayments()

  return (
    <>
      <DashboardPageHeader
        icon={ReceiptText}
        badge="Admin workspace"
        eyebrow="Revenue"
        title="Transactions"
        description="Every payment recorded on the platform, with the customer, technician, service and transaction ID. Total revenue is calculated across the full payments collection."
      />

      <div className="page-shell py-6 sm:py-8">
        <AdminTransactionsTable
          payments={payments}
          totalRevenue={totalRevenue}
        />
      </div>
    </>
  )
}
