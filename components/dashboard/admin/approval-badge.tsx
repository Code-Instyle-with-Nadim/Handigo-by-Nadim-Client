import { BadgeCheck, Clock3, XCircle, type LucideIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import type { ApprovalStatus } from "@/lib/dashboard-types"
import { cn } from "@/lib/utils"

const APPROVAL_META: Record<
  ApprovalStatus,
  { label: string; Icon: LucideIcon; className: string }
> = {
  pending: {
    label: "Pending",
    Icon: Clock3,
    className:
      "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  approved: {
    label: "Approved",
    Icon: BadgeCheck,
    className:
      "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  rejected: {
    label: "Rejected",
    Icon: XCircle,
    className:
      "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300",
  },
}

export function ApprovalBadge({
  status,
  className,
}: {
  status: ApprovalStatus
  className?: string
}) {
  const meta = APPROVAL_META[status] ?? APPROVAL_META.pending
  const Icon = meta.Icon

  return (
    <Badge
      variant="outline"
      className={cn(
        "h-6 gap-1.5 rounded-full px-2.5 text-[9.5px] font-bold tracking-[0.06em] uppercase",
        meta.className,
        className
      )}
    >
      <Icon className="size-3" />
      {meta.label}
    </Badge>
  )
}
