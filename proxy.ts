import { NextResponse, type NextRequest } from "next/server"

const SESSION_COOKIE_SUFFIX = "better-auth.session_token"

const AUTH_PAGES = new Set(["/sign-in", "/sign-up"])

function isDashboardPath(pathname: string) {
  return pathname === "/dashboard" || pathname.startsWith("/dashboard/")
}

/**
 * Optimistic cookie-presence check only. Better Auth stores the session in a
 * cookie whose name ends with `better-auth.session_token` (prefixed with
 * `__Secure-` on HTTPS deployments). Real session and role validation still
 * happens in server components/actions via `getServerSession()`.
 */
function hasSessionCookie(request: NextRequest) {
  return request.cookies
    .getAll()
    .some(
      (cookie) =>
        cookie.name.endsWith(SESSION_COOKIE_SUFFIX) &&
        cookie.value.length > 0
    )
}

/**
 * Next.js 16 Proxy (the renamed Middleware) for route protection:
 *
 * - Guests visiting `/dashboard` or any nested route are redirected to
 *   `/sign-in?redirect=<original path>` before the page renders.
 * - Signed-in visitors on `/sign-in` or `/sign-up` are sent to `/dashboard`.
 *   If a `redirect` parameter is present the request is allowed through so the
 *   page can validate the real session first; this prevents a stale session
 *   cookie from bouncing between `/dashboard` and `/sign-in` in a loop.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  const hasSession = hasSessionCookie(request)

  if (isDashboardPath(pathname) && !hasSession) {
    const signInUrl = request.nextUrl.clone()
    signInUrl.pathname = "/sign-in"
    signInUrl.search = ""
    signInUrl.searchParams.set("redirect", `${pathname}${search}`)
    return NextResponse.redirect(signInUrl)
  }

  if (
    AUTH_PAGES.has(pathname) &&
    hasSession &&
    !request.nextUrl.searchParams.has("redirect")
  ) {
    const dashboardUrl = request.nextUrl.clone()
    dashboardUrl.pathname = "/dashboard"
    dashboardUrl.search = ""
    return NextResponse.redirect(dashboardUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/dashboard", "/dashboard/:path*", "/sign-in", "/sign-up"],
}
