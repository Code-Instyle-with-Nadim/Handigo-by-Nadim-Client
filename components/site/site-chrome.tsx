"use client"

import { usePathname } from "next/navigation"
import { Toaster } from "sonner"

import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"

/**
 * The public site header and footer do not belong inside the dashboard, which
 * has its own sidebar chrome. Reading the pathname here keeps the root layout a
 * server component while still rendering the public chrome only on site pages.
 */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isDashboard =
    pathname === "/dashboard" || pathname?.startsWith("/dashboard/") === true

  return (
    <div className="flex min-h-svh flex-col">
      {isDashboard ? null : <SiteHeader />}
      {isDashboard ? (
        <div className="flex-1">{children}</div>
      ) : (
        <main className="flex-1">{children}</main>
      )}
      <Toaster position="top-right" richColors />
      {isDashboard ? null : <SiteFooter />}
    </div>
  )
}
