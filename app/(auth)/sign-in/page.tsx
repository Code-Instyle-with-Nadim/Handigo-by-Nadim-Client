import type { Metadata } from "next"
import { redirect } from "next/navigation"

import AuthShell from "@/components/auth/auth-shell"
import { SignInForm } from "@/components/auth/sign-in-form"
import { getRedirectFromSearchParams, getSafeRedirectPath } from "@/lib/redirects"
import { getRoleMeta, normalizeRole } from "@/lib/roles"
import { getServerSession } from "@/lib/session"

export const metadata: Metadata = {
  title: "Sign in",
  description:
    "Sign in to your HandiGo! account to book and manage home service visits.",
}

export const dynamic = "force-dynamic"

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const redirectTo = getSafeRedirectPath(
    getRedirectFromSearchParams(await searchParams)
  )
  const session = await getServerSession()

  if (session?.user) {
    redirect(
      redirectTo ?? getRoleMeta(normalizeRole(session.user.role)).dashboardHref
    )
  }

  return (
    <AuthShell mode="sign-in">
      <SignInForm redirectTo={redirectTo} />
    </AuthShell>
  )
}
