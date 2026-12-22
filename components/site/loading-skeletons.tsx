import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

function LoadingRegion({
  label,
  className,
  children,
}: {
  label: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-live="polite"
      className={className}
    >
      <span className="sr-only">{label}</span>
      {children}
    </div>
  )
}

function ServiceCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border/70 bg-card p-4">
      <Skeleton className="aspect-[16/10] w-full rounded-xl" />
      <div className="mt-4 space-y-2.5">
        <div className="flex items-center gap-2">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
        <Skeleton className="h-4 w-5/6 rounded-lg" />
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-2/3" />
        <div className="flex items-center justify-between gap-3 pt-2">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-9 w-24 rounded-xl" />
        </div>
      </div>
    </div>
  )
}

function StatCardSkeleton() {
  return (
    <div className="rounded-2xl border border-border/70 bg-card p-4">
      <div className="flex items-center justify-between gap-2">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="size-9 rounded-xl" />
      </div>
      <Skeleton className="mt-3.5 h-8 w-20 rounded-lg" />
      <Skeleton className="mt-2.5 h-3 w-36" />
    </div>
  )
}

function DashboardHeroSkeleton() {
  return (
    <section className="border-b border-border/70">
      <div className="page-shell py-6 sm:py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Skeleton className="h-6 w-44 rounded-full" />
          <Skeleton className="h-10 w-36 rounded-xl" />
        </div>
        <div className="mt-5 max-w-3xl space-y-3">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-10 w-80 max-w-full rounded-2xl" />
          <Skeleton className="h-4 w-full max-w-xl" />
          <Skeleton className="h-4 w-2/3 max-w-md" />
        </div>
      </div>
    </section>
  )
}

export function HomeLoadingSkeleton() {
  return (
    <LoadingRegion label="Loading HandiGo! home page" className="min-h-[60vh]">
      <section className="relative isolate overflow-hidden border-b border-border/70">
        <div className="page-shell grid gap-10 py-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-20">
          <div className="space-y-4">
            <Skeleton className="h-6 w-44 rounded-full" />
            <div className="space-y-3">
              <Skeleton className="h-12 w-full max-w-xl rounded-2xl" />
              <Skeleton className="h-12 w-4/5 max-w-lg rounded-2xl" />
            </div>
            <Skeleton className="h-4 w-full max-w-md" />
            <Skeleton className="h-4 w-3/4 max-w-sm" />
            <div className="flex flex-wrap gap-3 pt-2">
              <Skeleton className="h-11 w-40 rounded-xl" />
              <Skeleton className="h-11 w-36 rounded-xl" />
            </div>
            <div className="flex flex-wrap items-center gap-4 pt-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="flex items-center gap-2">
                  <Skeleton className="size-8 rounded-lg" />
                  <Skeleton className="h-3.5 w-20" />
                </div>
              ))}
            </div>
          </div>
          <Skeleton className="aspect-[4/3] w-full rounded-[2rem]" />
        </div>
      </section>

      <section className="page-shell py-14">
        <div className="mx-auto max-w-xl space-y-3 text-center">
          <Skeleton className="mx-auto h-5 w-32 rounded-full" />
          <Skeleton className="mx-auto h-9 w-3/4 rounded-2xl" />
          <Skeleton className="mx-auto h-3.5 w-2/3" />
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <ServiceCardSkeleton key={index} />
          ))}
        </div>
      </section>
    </LoadingRegion>
  )
}

export function ServicesLoadingSkeleton() {
  return (
    <LoadingRegion label="Loading services" className="min-h-[60vh]">
      <section className="border-b border-border/70">
        <div className="page-shell py-6 sm:py-8">
          <Skeleton className="h-6 w-32 rounded-full" />
          <Skeleton className="mt-4 h-10 w-72 max-w-full rounded-2xl" />
          <Skeleton className="mt-3 h-4 w-full max-w-xl" />
          <Skeleton className="mt-2 h-4 w-2/3 max-w-md" />
        </div>
      </section>

      <div className="page-shell py-6 sm:py-8">
        <div className="rounded-2xl border border-border/70 bg-card p-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <Skeleton className="h-10 min-w-[12rem] flex-1 rounded-xl" />
            <Skeleton className="h-10 w-36 rounded-xl" />
            <Skeleton className="h-10 w-36 rounded-xl" />
            <Skeleton className="h-10 w-32 rounded-xl" />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {Array.from({ length: 8 }).map((_, index) => (
              <Skeleton key={index} className="h-7 w-24 rounded-full" />
            ))}
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 9 }).map((_, index) => (
            <ServiceCardSkeleton key={index} />
          ))}
        </div>
      </div>
    </LoadingRegion>
  )
}

export function ServiceDetailLoadingSkeleton() {
  return (
    <LoadingRegion label="Loading service details" className="min-h-[60vh]">
      <section className="border-b border-border/70">
        <div className="page-shell py-6 sm:py-8">
          <Skeleton className="h-4 w-48" />
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Skeleton className="h-6 w-24 rounded-full" />
            <Skeleton className="h-6 w-28 rounded-full" />
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
          <Skeleton className="mt-4 h-11 w-96 max-w-full rounded-2xl" />
          <Skeleton className="mt-3 h-4 w-full max-w-2xl" />
        </div>
      </section>

      <div className="page-shell grid gap-5 py-6 sm:py-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-5">
          <Skeleton className="aspect-[16/8] w-full rounded-2xl" />
          <section className="rounded-2xl border border-border/70 bg-card p-5">
            <Skeleton className="h-5 w-40 rounded-lg" />
            <div className="mt-4 space-y-2.5">
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-11/12" />
              <Skeleton className="h-3.5 w-3/4" />
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 rounded-xl border border-border/60 p-3"
                >
                  <Skeleton className="size-9 shrink-0 rounded-lg" />
                  <div className="space-y-1.5">
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="h-3.5 w-28" />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-border/70 bg-card p-5">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="mt-2 h-9 w-32 rounded-xl" />
            <div className="mt-4 space-y-2.5">
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-5/6" />
              <Skeleton className="h-3.5 w-2/3" />
            </div>
            <Skeleton className="mt-5 h-11 w-full rounded-xl" />
            <Skeleton className="mt-2 h-11 w-full rounded-xl" />
          </div>
          <Skeleton className="h-28 w-full rounded-2xl" />
        </aside>
      </div>
    </LoadingRegion>
  )
}

export function AuthLoadingSkeleton() {
  return (
    <LoadingRegion label="Loading authentication form" className="min-h-[60vh]">
      <section className="relative isolate overflow-hidden">
        <div className="page-shell grid gap-10 py-10 sm:py-14 lg:grid-cols-[0.92fr_1.08fr] lg:items-stretch lg:gap-14 lg:py-16">
          <Skeleton className="hidden min-h-[34rem] rounded-[2rem] lg:block" />

          <div className="mx-auto w-full max-w-[26rem] self-center">
            <Skeleton className="h-6 w-36 rounded-full" />
            <Skeleton className="mt-4 h-10 w-4/5 rounded-2xl" />
            <Skeleton className="mt-3 h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-2/3" />

            <div className="mt-7 space-y-4">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="space-y-2">
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton className="h-11 w-full rounded-xl" />
                </div>
              ))}
              <Skeleton className="h-11 w-full rounded-xl" />
              <div className="flex items-center gap-3">
                <Skeleton className="h-px flex-1 rounded-none" />
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-px flex-1 rounded-none" />
              </div>
              <Skeleton className="h-11 w-full rounded-xl" />
              <Skeleton className="mx-auto h-3.5 w-48" />
            </div>
          </div>
        </div>
      </section>
    </LoadingRegion>
  )
}

export function PaymentLoadingSkeleton() {
  return (
    <LoadingRegion label="Loading payment status" className="min-h-[60vh]">
      <section className="page-shell py-14 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <Skeleton className="mx-auto h-6 w-36 rounded-full" />
          <Skeleton className="mx-auto mt-6 size-20 rounded-[1.75rem]" />
          <Skeleton className="mx-auto mt-6 h-12 w-72 max-w-full rounded-2xl" />
          <Skeleton className="mx-auto mt-4 h-4 w-full max-w-xl" />
          <Skeleton className="mx-auto mt-2 h-4 w-2/3 max-w-md" />

          <div className="mx-auto mt-8 max-w-xl rounded-2xl border border-border/70 bg-card p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-9 w-32 rounded-xl" />
              </div>
              <Skeleton className="h-6 w-28 rounded-full" />
            </div>
            <Skeleton className="mt-4 h-3 w-28" />
            <Skeleton className="mt-2 h-10 w-full rounded-xl" />
            <div className="mt-4 grid gap-3 border-t border-border/60 pt-4 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="space-y-2">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-4 w-32" />
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-col justify-center gap-2.5 sm:flex-row">
            <Skeleton className="h-11 w-full rounded-xl sm:w-44" />
            <Skeleton className="h-11 w-full rounded-xl sm:w-36" />
          </div>
        </div>
      </section>
    </LoadingRegion>
  )
}

export function AboutLoadingSkeleton() {
  return (
    <LoadingRegion label="Loading about page" className="min-h-[60vh]">
      <section className="border-b border-border/70">
        <div className="page-shell py-8 sm:py-12">
          <Skeleton className="h-6 w-32 rounded-full" />
          <Skeleton className="mt-4 h-11 w-96 max-w-full rounded-2xl" />
          <Skeleton className="mt-3 h-4 w-full max-w-2xl" />
          <Skeleton className="mt-2 h-4 w-3/4 max-w-xl" />
        </div>
      </section>

      <div className="page-shell space-y-8 py-8">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <StatCardSkeleton key={index} />
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-border/70 bg-card p-5"
            >
              <Skeleton className="size-10 rounded-xl" />
              <Skeleton className="mt-4 h-5 w-40 rounded-lg" />
              <div className="mt-3 space-y-2">
                <Skeleton className="h-3.5 w-full" />
                <Skeleton className="h-3.5 w-11/12" />
                <Skeleton className="h-3.5 w-2/3" />
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-border/70 bg-card p-5">
          <Skeleton className="h-6 w-48 rounded-lg" />
          <div className="mt-4 space-y-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="flex items-center justify-between gap-4 rounded-xl border border-border/60 px-4 py-3.5"
              >
                <Skeleton className="h-4 w-2/3 rounded-lg" />
                <Skeleton className="size-5 shrink-0 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </LoadingRegion>
  )
}

export function ContentLoadingSkeleton({
  label = "Loading page",
}: {
  label?: string
}) {
  return (
    <LoadingRegion label={label} className="min-h-[60vh]">
      <section className="border-b border-border/70">
        <div className="page-shell py-8 sm:py-12">
          <Skeleton className="h-6 w-32 rounded-full" />
          <Skeleton className="mt-4 h-11 w-80 max-w-full rounded-2xl" />
          <Skeleton className="mt-3 h-4 w-full max-w-2xl" />
        </div>
      </section>

      <div className="page-shell py-8">
        <div className="max-w-3xl space-y-6 rounded-2xl border border-border/70 bg-card p-6">
          {Array.from({ length: 3 }).map((_, section) => (
            <div key={section} className="space-y-2.5">
              <Skeleton className="h-5 w-48 rounded-lg" />
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-11/12" />
              <Skeleton className="h-3.5 w-4/5" />
              <Skeleton className="h-3.5 w-2/3" />
            </div>
          ))}
        </div>
      </div>
    </LoadingRegion>
  )
}

export function DashboardOverviewSkeleton() {
  return (
    <LoadingRegion
      label="Loading dashboard overview"
      className="min-h-[60vh]"
    >
      <DashboardHeroSkeleton />

      <div className="page-shell py-6 sm:py-8">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <StatCardSkeleton key={index} />
          ))}
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <section className="overflow-hidden rounded-2xl border border-border/70 bg-card">
            <div className="flex items-center justify-between gap-3 border-b border-border/60 px-4 py-3.5 sm:px-5">
              <div className="space-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-5 w-40 rounded-lg" />
              </div>
              <Skeleton className="h-4 w-16" />
            </div>

            <div className="divide-y divide-border/60">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 px-4 py-3 sm:px-5"
                >
                  <Skeleton className="size-10 shrink-0 rounded-xl" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <Skeleton className="h-3.5 w-2/3 rounded-lg" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <Skeleton className="h-3.5 w-14" />
                    <Skeleton className="h-5 w-20 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <aside className="space-y-3">
            <div className="rounded-2xl border border-border/70 bg-card p-4">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="mt-2 h-5 w-32 rounded-lg" />
              <div className="mt-3 space-y-2">
                {Array.from({ length: 4 }).map((_, index) => (
                  <Skeleton key={index} className="h-12 w-full rounded-xl" />
                ))}
              </div>
            </div>
            <Skeleton className="h-36 w-full rounded-2xl" />
          </aside>
        </div>
      </div>
    </LoadingRegion>
  )
}

export function DashboardTableSkeleton({
  rows = 6,
  summaryCards = 0,
  showFilters = true,
  label = "Loading dashboard list",
}: {
  rows?: number
  summaryCards?: number
  showFilters?: boolean
  label?: string
}) {
  return (
    <LoadingRegion label={label} className="min-h-[60vh]">
      <DashboardHeroSkeleton />

      <div className="page-shell space-y-5 py-6 sm:py-8">
        {summaryCards > 0 ? (
          <div
            className={cn(
              "grid gap-3",
              summaryCards >= 4
                ? "sm:grid-cols-2 xl:grid-cols-4"
                : "sm:grid-cols-3"
            )}
          >
            {Array.from({ length: summaryCards }).map((_, index) => (
              <StatCardSkeleton key={index} />
            ))}
          </div>
        ) : null}

        <section className="overflow-hidden rounded-2xl border border-border/70 bg-card">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 px-4 py-3.5 sm:px-5">
            <div className="space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-5 w-44 rounded-lg" />
            </div>
            <Skeleton className="h-5 w-24 rounded-full" />
          </div>

          {showFilters ? (
            <div className="flex flex-wrap items-center gap-2.5 border-b border-border/60 bg-muted/20 px-4 py-3 sm:px-5">
              <Skeleton className="h-9 min-w-[12rem] flex-1 rounded-xl" />
              <Skeleton className="h-9 w-32 rounded-xl" />
              <Skeleton className="h-9 w-28 rounded-xl" />
            </div>
          ) : null}

          <div className="hidden gap-4 border-b border-border/60 bg-muted/15 px-4 py-3 sm:grid sm:grid-cols-[1.4fr_1fr_1fr_0.7fr] sm:px-5">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-3 w-20" />
            <Skeleton className="ml-auto h-3 w-16" />
          </div>

          <div className="divide-y divide-border/60">
            {Array.from({ length: rows }).map((_, index) => (
              <div
                key={index}
                className="grid gap-3 px-4 py-3.5 sm:grid-cols-[1.4fr_1fr_1fr_0.7fr] sm:items-center sm:gap-4 sm:px-5"
              >
                <div className="flex items-center gap-3">
                  <Skeleton className="size-10 shrink-0 rounded-xl" />
                  <div className="min-w-0 space-y-2">
                    <Skeleton className="h-3.5 w-36 max-w-full rounded-lg" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
                <Skeleton className="h-3.5 w-28" />
                <Skeleton className="h-5 w-20 rounded-full" />
                <div className="flex sm:justify-end">
                  <Skeleton className="h-8 w-20 rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </LoadingRegion>
  )
}

export function DashboardFormSkeleton({
  fields = 5,
  label = "Loading dashboard form",
}: {
  fields?: number
  label?: string
}) {
  return (
    <LoadingRegion label={label} className="min-h-[60vh]">
      <DashboardHeroSkeleton />

      <div className="page-shell py-6 sm:py-8">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <section className="rounded-2xl border border-border/70 bg-card p-5">
            <Skeleton className="h-5 w-40 rounded-lg" />
            <Skeleton className="mt-2 h-3.5 w-2/3" />

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {Array.from({ length: fields }).map((_, index) => (
                <div key={index} className="space-y-2">
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton
                    className={cn(
                      "w-full rounded-xl",
                      index % 3 === 0 ? "h-24" : "h-11"
                    )}
                  />
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <Skeleton className="h-10 w-32 rounded-xl" />
              <Skeleton className="h-10 w-24 rounded-xl" />
            </div>
          </section>

          <aside className="space-y-3">
            <Skeleton className="h-40 w-full rounded-2xl" />
            <Skeleton className="h-28 w-full rounded-2xl" />
          </aside>
        </div>
      </div>
    </LoadingRegion>
  )
}
