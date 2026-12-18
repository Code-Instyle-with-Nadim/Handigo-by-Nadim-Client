import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { getRoleMeta, normalizeRole } from "@/lib/roles"
import { getServerSession } from "@/lib/session"

export const metadata: Metadata = {
  title: "Dashboard",
}

export const dynamic = "force-dynamic"

export default async function DashboardPage() {
  const session = await getServerSession()

  if (!session?.user) {
    redirect(`/sign-in?redirect=${encodeURIComponent("/dashboard")}`)
  }

  const role = normalizeRole(session.user.role)

  redirect(getRoleMeta(role).dashboardHref)
}
