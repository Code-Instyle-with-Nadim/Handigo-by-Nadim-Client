import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"

type DashboardPageHeaderProps = {
  icon: LucideIcon
  badge: string
  eyebrow: string
  title: string
  description: string
  action?: ReactNode
}

/**
 * Shared hero for dashboard pages. Keeps the admin and profile sections
 * visually aligned with the customer and technician workspaces.
 */
export function DashboardPageHeader({
  icon: Icon,
  badge,
  eyebrow,
  title,
  description,
  action,
}: DashboardPageHeaderProps) {
  return (
    <section className="relative isolate overflow-hidden border-b border-border/70">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-[radial-gradient(75%_120%_at_88%_0%,#e5efff_0%,rgba(246,248,252,0)_66%)] dark:bg-[radial-gradient(75%_120%_at_88%_0%,#0b2a52_0%,rgba(7,20,38,0)_66%)]"
      />
      <div
        aria-hidden="true"
        className="brand-grid absolute inset-0 -z-10 opacity-50"
      />

      <div className="page-shell py-6 sm:py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Badge
            variant="outline"
            className="h-6 gap-1.5 rounded-full border-primary/20 bg-primary/10 px-2.5 text-[9.5px] font-bold tracking-[0.08em] text-primary uppercase"
          >
            <Icon className="size-3" />
            {badge}
          </Badge>

          {action}
        </div>

        <div className="mt-5 max-w-3xl">
          <p className="text-[10px] font-bold tracking-[0.18em] text-primary uppercase">
            {eyebrow}
          </p>
          <h1 className="display-title mt-2 text-[2rem] leading-[1.05] sm:text-[2.5rem]">
            {title}
          </h1>
          <p className="mt-2.5 max-w-2xl text-[12.5px] leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>
      </div>
    </section>
  )
}
