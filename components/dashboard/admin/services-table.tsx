"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import {
  BadgeCheck,
  CheckCircle2,
  Filter,
  Loader2,
  Search,
  SearchX,
  Wrench,
  X,
  XCircle,
} from "lucide-react"
import { toast } from "sonner"

import { ApprovalBadge } from "@/components/dashboard/admin/approval-badge"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { setServiceApprovalStatus } from "@/lib/actions/AdminService"
import type { ApprovalStatus, ServiceRecord } from "@/lib/dashboard-types"
import { formatPrice } from "@/lib/format"
import { cn } from "@/lib/utils"

type FilterValue = "all" | ApprovalStatus
type ReviewStatus = "approved" | "rejected"

type PendingReview = {
  id: string
  status: ReviewStatus
}

const FILTER_OPTIONS: { value: FilterValue; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
]

const PRIMARY_ACTION_CLASS =
  "h-8 rounded-lg bg-[linear-gradient(135deg,#2f6df6_0%,#1e56e0_56%,#173fb8_100%)] px-2.5 text-[11px] font-semibold text-white shadow-[0_12px_24px_-14px_rgba(37,99,235,0.9)] transition-all hover:brightness-110 focus-visible:ring-3 focus-visible:ring-primary/35 disabled:cursor-not-allowed disabled:opacity-70"

const submittedFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Dhaka",
  month: "short",
  day: "numeric",
  year: "numeric",
})

function formatSubmitted(value: string) {
  if (!value) {
    return "Not recorded"
  }

  const date = new Date(value)

  return Number.isNaN(date.getTime()) ? value : submittedFormatter.format(date)
}

function ServiceThumb({
  title,
  image,
  className,
}: {
  title: string
  image: string
  className?: string
}) {
  return (
    <span
      className={cn(
        "relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-brand-soft text-primary ring-1 ring-primary/10",
        className
      )}
    >
      <Wrench className="size-4" />
      {image ? (
        <span
          role="img"
          aria-label={title}
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${JSON.stringify(image)})` }}
        />
      ) : null}
    </span>
  )
}

function ReviewActions({
  service,
  pending,
  onReview,
}: {
  service: ServiceRecord
  pending: PendingReview | null
  onReview: (service: ServiceRecord, status: ReviewStatus) => void
}) {
  const busy = pending !== null
  const approving = pending?.id === service.id && pending.status === "approved"
  const rejecting = pending?.id === service.id && pending.status === "rejected"

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Button
        type="button"
        size="sm"
        onClick={() => onReview(service, "approved")}
        disabled={busy || service.approvalStatus === "approved"}
        className={PRIMARY_ACTION_CLASS}
      >
        {approving ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <CheckCircle2 className="size-3.5" />
        )}
        {approving ? "Approving…" : "Approve"}
      </Button>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => onReview(service, "rejected")}
        disabled={busy || service.approvalStatus === "rejected"}
        className="h-8 rounded-lg border-destructive/20 px-2.5 text-[11px] font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
      >
        {rejecting ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <XCircle className="size-3.5" />
        )}
        {rejecting ? "Rejecting…" : "Reject"}
      </Button>
    </div>
  )
}

function FilterEmpty({
  filter,
  hasQuery,
  onReset,
  onClearSearch,
}: {
  filter: FilterValue
  hasQuery: boolean
  onReset: () => void
  onClearSearch: () => void
}) {
  if (hasQuery) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-12 text-center">
        <span className="mx-auto grid size-11 place-items-center rounded-2xl bg-muted text-muted-foreground">
          <SearchX className="size-5" />
        </span>
        <p className="mt-3 text-[13px] font-semibold">No matching services</p>
        <p className="mx-auto mt-1 max-w-sm text-[11px] leading-relaxed text-muted-foreground">
          Try a service title, technician, category or area.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onClearSearch}
          className="mt-4 h-8 rounded-lg px-3 text-[11px] font-semibold"
        >
          Clear search
        </Button>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-12 text-center">
      <span className="mx-auto grid size-11 place-items-center rounded-2xl bg-muted text-muted-foreground">
        <Filter className="size-5" />
      </span>
      <p className="mt-3 text-[13px] font-semibold">
        No {filter === "all" ? "" : `${filter} `}services
      </p>
      <p className="mt-1 text-[11px] text-muted-foreground">
        Nothing matches this filter right now.
      </p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onReset}
        className="mt-4 h-8 rounded-lg px-3 text-[11px] font-semibold"
      >
        Show all services
      </Button>
    </div>
  )
}

export function AdminServicesTable({
  services,
}: {
  services: ServiceRecord[]
}) {
  const router = useRouter()
  const [filter, setFilter] = useState<FilterValue>("pending")
  const [query, setQuery] = useState("")
  const [patches, setPatches] = useState<Record<string, ApprovalStatus>>({})
  const [pending, setPending] = useState<PendingReview | null>(null)

  const items = useMemo(
    () =>
      services.map((service) => ({
        ...service,
        approvalStatus: patches[service.id] ?? service.approvalStatus,
      })),
    [services, patches]
  )

  const counts = useMemo<Record<FilterValue, number>>(() => {
    const next: Record<FilterValue, number> = {
      all: items.length,
      pending: 0,
      approved: 0,
      rejected: 0,
    }

    for (const service of items) {
      next[service.approvalStatus] += 1
    }

    return next
  }, [items])

  const normalizedQuery = query.trim().toLowerCase()

  const filtered = useMemo(() => {
    return items.filter((service) => {
      if (filter !== "all" && service.approvalStatus !== filter) {
        return false
      }

      if (!normalizedQuery) {
        return true
      }

      return [
        service.title,
        service.technicianName,
        service.technicianEmail,
        service.category,
        service.serviceArea,
      ].some((value) => value.toLowerCase().includes(normalizedQuery))
    })
  }, [items, filter, normalizedQuery])

  async function handleReview(service: ServiceRecord, status: ReviewStatus) {
    if (pending !== null) {
      return
    }

    setPending({ id: service.id, status })

    try {
      const result = await setServiceApprovalStatus(service.id, status)

      if (!result.success) {
        toast.error(result.message)
        return
      }

      setPatches((previous) => ({ ...previous, [service.id]: status }))
      toast.success(result.message, {
        description: service.title,
      })
      router.refresh()
    } catch (error) {
      console.error("Unable to review service", error)
      toast.error("Could not review this service. Please try again.")
    } finally {
      setPending(null)
    }
  }

  if (services.length === 0) {
    return (
      <Empty className="border border-dashed border-border bg-card/70 py-14">
        <EmptyHeader>
          <EmptyMedia
            variant="icon"
            className="size-12 rounded-2xl bg-primary/10 text-primary"
          >
            <Wrench className="size-5" />
          </EmptyMedia>
          <EmptyTitle className="text-base">No services yet</EmptyTitle>
          <EmptyDescription className="text-[11.5px] leading-relaxed">
            Technician listings will appear here as soon as they are submitted
            for approval.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <p className="text-[10.5px] text-muted-foreground">
            Pending listings are shown first by default.
          </p>
        </EmptyContent>
      </Empty>
    )
  }

  return (
    <div className="w-full space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[10px] font-bold tracking-[0.16em] text-primary uppercase">
            Approval queue
          </p>
          <h2 className="display-title mt-1 text-xl sm:text-2xl">
            Service listings
          </h2>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {counts.pending} pending · {counts.approved} approved ·{" "}
            {counts.rejected} rejected
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              inputMode="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search service, technician or area"
              aria-label="Search services"
              className="h-10 rounded-xl border-border/70 bg-card pr-9 pl-9 text-[11.5px] shadow-[0_10px_30px_-26px_rgba(7,26,51,0.5)] focus-visible:border-primary/40 focus-visible:ring-primary/15"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 grid size-6 -translate-y-1/2 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            ) : null}
          </div>

          <p className="text-[10.5px] text-muted-foreground">
            {filtered.length} of {items.length} service
            {items.length === 1 ? "" : "s"} · pending first
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {FILTER_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={filter === option.value}
            onClick={() => setFilter(option.value)}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[11px] font-semibold transition-colors",
              filter === option.value
                ? "border-primary/25 bg-primary/10 text-primary"
                : "border-border/70 bg-card text-muted-foreground hover:border-primary/20 hover:bg-brand-soft hover:text-primary"
            )}
          >
            {option.label}
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 text-[9px] tabular-nums",
                filter === option.value
                  ? "bg-primary/15 text-primary"
                  : "bg-muted text-muted-foreground"
              )}
            >
              {counts[option.value]}
            </span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <FilterEmpty
          filter={filter}
          hasQuery={normalizedQuery.length > 0}
          onReset={() => setFilter("all")}
          onClearSearch={() => setQuery("")}
        />
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[0_24px_60px_-50px_rgba(7,26,51,0.65)] xl:block">
            <Table className="min-w-[70rem] table-fixed">
              <colgroup>
                <col className="w-[22%]" />
                <col className="w-[15%]" />
                <col className="w-[9%]" />
                <col className="w-[13%]" />
                <col className="w-[10%]" />
                <col className="w-[11%]" />
                <col className="w-[20%]" />
              </colgroup>
              <TableHeader>
                <TableRow className="border-border/70 bg-muted/30 hover:bg-muted/30">
                  {[
                    "Service",
                    "Technician",
                    "Price",
                    "Area",
                    "Submitted",
                    "Status",
                    "Actions",
                  ].map((heading) => (
                    <TableHead
                      key={heading}
                      scope="col"
                      className={cn(
                        "py-2.5 text-[9.5px] font-bold tracking-[0.13em] text-muted-foreground/70 uppercase",
                        heading === "Status" || heading === "Actions"
                          ? "px-3"
                          : "px-4"
                      )}
                    >
                      {heading}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>

              <TableBody>
                {filtered.map((service) => (
                  <TableRow
                    key={service.id}
                    className="border-border/60 hover:bg-muted/20"
                  >
                    <TableCell className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <ServiceThumb
                          title={service.title}
                          image={service.image}
                        />
                        <div className="min-w-0">
                          <p
                            className="line-clamp-2 text-[12px] leading-snug font-semibold"
                            title={service.title}
                          >
                            {service.title}
                          </p>
                          <p className="mt-0.5 truncate text-[10px] text-muted-foreground">
                            {service.category}
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="px-4 py-3">
                      <p className="truncate text-[11.5px] font-medium">
                        {service.technicianName}
                      </p>
                      <p className="truncate text-[10px] text-muted-foreground">
                        {service.technicianEmail}
                      </p>
                    </TableCell>

                    <TableCell className="px-4 py-3">
                      <p className="font-display text-[12px] font-semibold tabular-nums">
                        {formatPrice(service.basePrice)}
                      </p>
                    </TableCell>

                    <TableCell className="px-4 py-3">
                      <p
                        className="truncate text-[11px] text-muted-foreground"
                        title={service.serviceArea}
                      >
                        {service.serviceArea || "Not set"}
                      </p>
                    </TableCell>

                    <TableCell className="px-4 py-3">
                      <p className="text-[11px] whitespace-nowrap">
                        {formatSubmitted(service.createdAt)}
                      </p>
                    </TableCell>

                    <TableCell className="px-3 py-3">
                      <ApprovalBadge status={service.approvalStatus} />
                    </TableCell>

                    <TableCell className="px-3 py-3">
                      <ReviewActions
                        service={service}
                        pending={pending}
                        onReview={handleReview}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="grid gap-3 xl:hidden">
            {filtered.map((service) => (
              <article
                key={service.id}
                className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[0_18px_45px_-42px_rgba(7,26,51,0.6)]"
              >
                <div className="flex items-start gap-3 p-3.5">
                  <ServiceThumb
                    title={service.title}
                    image={service.image}
                    className="size-12 rounded-xl"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[13px] leading-snug font-semibold">
                          {service.title}
                        </p>
                        <p className="mt-0.5 truncate text-[10.5px] text-muted-foreground">
                          {service.technicianName}
                          <span className="mx-1.5 text-border">•</span>
                          {service.category}
                        </p>
                      </div>
                      <p className="shrink-0 font-display text-[13px] font-semibold tabular-nums">
                        {formatPrice(service.basePrice)}
                      </p>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <ApprovalBadge status={service.approvalStatus} />
                      <span className="text-[10px] text-muted-foreground">
                        {service.serviceArea || "Area not set"}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        Submitted {formatSubmitted(service.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 bg-muted/15 px-3.5 py-2.5">
                  <p className="text-[8.5px] font-bold tracking-[0.12em] text-muted-foreground/60 uppercase">
                    Review
                  </p>
                  <ReviewActions
                    service={service}
                    pending={pending}
                    onReview={handleReview}
                  />
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      <p className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-muted-foreground">
        <BadgeCheck className="mt-0.5 size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
        Approved services appear on the public services page immediately.
        Rejected services stay in the technician&apos;s dashboard so they can
        revise and resubmit.
      </p>
    </div>
  )
}
