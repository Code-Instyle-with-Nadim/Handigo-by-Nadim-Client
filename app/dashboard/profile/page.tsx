import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { UserRound } from "lucide-react"

import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header"
import { ProfileForm } from "@/components/dashboard/profile/profile-form"
import { buildIdFilter } from "@/lib/collections"
import { db } from "@/lib/mongodb"
import { normalizeRole } from "@/lib/roles"
import { getServerSession } from "@/lib/session"

export const metadata: Metadata = {
  title: "Profile & settings",
  description:
    "Update your HandiGo! name, phone, area, bio and profile photo. Your email and role stay read-only.",
}

export const dynamic = "force-dynamic"

function asString(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback
}

function toIsoString(value: unknown) {
  if (value instanceof Date) {
    return value.toISOString()
  }

  if (typeof value === "string" && value) {
    const time = Date.parse(value)

    return Number.isNaN(time) ? value : new Date(time).toISOString()
  }

  return ""
}

export default async function ProfilePage() {
  const session = await getServerSession()
  const sessionUser = session?.user

  if (!sessionUser) {
    redirect(`/sign-in?redirect=${encodeURIComponent("/dashboard/profile")}`)
  }

  let raw: Record<string, unknown> | null = null

  try {
    const document = await db
      .collection("user")
      .findOne(buildIdFilter(String(sessionUser.id)))
    raw = (document as Record<string, unknown> | null) ?? null
  } catch (error) {
    console.error("Unable to load the full profile", error)
  }

  const name =
    asString(raw?.name) || asString(sessionUser.name) || "HandiGo! member"
  const email = asString(raw?.email) || asString(sessionUser.email)
  const image = asString(raw?.image) || asString(sessionUser.image)
  const phone = asString(raw?.phone) || asString(sessionUser.phone)
  const area = asString(raw?.area) || asString(sessionUser.area)
  const bio = asString(raw?.bio) || asString(sessionUser.bio)
  const role = normalizeRole(
    asString(raw?.role) || asString(sessionUser.role) || "customer"
  )
  const joinedAt =
    toIsoString(raw?.createdAt) || toIsoString(sessionUser.createdAt)

  return (
    <>
      <DashboardPageHeader
        icon={UserRound}
        badge="Account settings"
        eyebrow="Your profile"
        title="Profile & settings"
        description="Keep the details customers and technicians see up to date. Your name and photo update in the navbar and dashboard as soon as you save."
      />

      <div className="page-shell py-6 sm:py-8">
        <ProfileForm
          user={{
            id: String(sessionUser.id),
            name,
            email,
            image,
            phone,
            area,
            bio,
            role,
            joinedAt,
          }}
        />
      </div>
    </>
  )
}
