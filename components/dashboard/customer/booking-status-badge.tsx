import {
  Ban,
  CalendarCheck2,
  CheckCircle2,
  Clock3,
  Wrench,
  XCircle,
  type LucideIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import type { BookingStatus } from "@/lib/dashboard-types"
import { cn } from "@/lib/utils"

const STATUS_META: Record<
  BookingStatus,
  { label: string; Icon: LucideIcon; className: string }
> = {
  requested: {
    label: "Requested",
    Icon: Clock3,
    className:
      "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  accepted: {
    label: "Accepted",
    Icon: CalendarCheck2,
    className: "border-sky-500/25 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  },
  "in-progress": {
    label: "In Progress",
    Icon: Wrench,
    className:
      "border-violet-500/25 bg-violet-500/10 text-violet-700 dark:text-violet-300",
  },
  completed: {
    label: "Completed",
    Icon: CheckCircle2,
    className:
      "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  rejected: {
    label: "Rejected",
    Icon: XCircle,
    className:
      "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300",
  },
  cancelled: {
    label: "Cancelled",
    Icon: Ban,
    className:
      "border-slate-500/25 bg-slate-500/10 text-slate-600 dark:text-slate-300",
  },
}

export function BookingStatusBadge({
  status,
  className,
}: {
  status: BookingStatus
  className?: string
}) {
  const meta = STATUS_META[status] ?? STATUS_META.requested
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
