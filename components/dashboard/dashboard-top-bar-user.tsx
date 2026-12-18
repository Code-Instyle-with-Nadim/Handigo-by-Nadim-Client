"use client"

import Link from "next/link"
import { UserRound } from "lucide-react"

import { authClient } from "@/lib/auth-client"
import { getRoleMeta, normalizeRole } from "@/lib/roles"
import { cn } from "@/lib/utils"

function getInitials(name?: string | null, email?: string | null) {
  const source = name?.trim() || email?.split("@")[0] || "HG"
  const parts = source.split(/\s+/).filter(Boolean)

  if (parts.length > 1) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }

  return source.slice(0, 2).toUpperCase()
}

/**
 * Small account chip in the dashboard top bar. It subscribes to the shared
 * Better Auth session store, so a profile save updates it without a reload.
 */
export function DashboardTopBarUser() {
  const { data: session, isPending } = authClient.useSession()
  const user = session?.user

  if (isPending) {
    return (
      <div
        aria-hidden="true"
        className="ml-auto flex items-center gap-2 rounded-full border border-border/60 bg-card/60 p-1 pr-2.5"
      >
        <span className="size-7 animate-pulse rounded-full bg-muted" />
        <span className="hidden h-2.5 w-20 animate-pulse rounded-full bg-muted sm:block" />
      </div>
    )
  }

  if (!user) {
    return null
  }

  const role = normalizeRole(user.role)
  const roleMeta = getRoleMeta(role)

  return (
    <Link
      href="/dashboard/profile"
      title="Open profile & settings"
      className="group ml-auto flex items-center gap-2 rounded-full border border-border/60 bg-card/60 p-1 pr-2.5 transition-colors hover:border-primary/25 hover:bg-brand-soft focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none"
    >
      <span className="relative grid size-7 shrink-0 place-items-center overflow-hidden rounded-full bg-brand-deep font-display text-[8px] font-bold tracking-[0.05em] text-white ring-1 ring-black/10 dark:ring-white/15">
        {getInitials(user.name, user.email)}
        {user.image ? (
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${JSON.stringify(user.image)})` }}
          />
        ) : null}
      </span>

      <span className="hidden min-w-0 sm:block">
        <span className="block max-w-[9rem] truncate text-[11px] leading-tight font-semibold">
          {user.name || "HandiGo! member"}
        </span>
        <span
          className={cn(
            "block text-[8px] font-bold tracking-[0.12em] uppercase",
            role === "admin"
              ? "text-amber-600 dark:text-amber-400"
              : role === "technician"
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-primary"
          )}
        >
          {roleMeta.label}
        </span>
      </span>

      <UserRound className="hidden size-3 text-muted-foreground/60 transition-colors group-hover:text-primary sm:block" />
    </Link>
  )
}
