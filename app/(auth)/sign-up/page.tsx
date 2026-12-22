import type { Metadata } from "next"
import { redirect } from "next/navigation"

import AuthShell from "@/components/auth/auth-shell"
import SignUpForm from "@/components/auth/sign-up-form"
import { getRedirectFromSearchParams, getSafeRedirectPath } from "@/lib/redirects"
import { getRoleMeta, normalizeRole } from "@/lib/roles"
import { getServerSession } from "@/lib/session"

export const metadata: Metadata = {
  title: "Create an account",
  description:
    "Join HandiGo! as a customer or technician. Book vetted home pros or find local work that fits your craft.",
}

export const dynamic = "force-dynamic"

export default async function SignUpPage({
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
    <AuthShell mode="sign-up">
      <SignUpForm redirectTo={redirectTo} />
    </AuthShell>
  )
}
