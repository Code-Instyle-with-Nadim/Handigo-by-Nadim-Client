import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  Clock3,
  House,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  UserRound,
  Wrench,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { formatPrice } from "@/lib/format"
import { getApprovedServices } from "@/lib/public-services"
import {
  SERVICE_CATEGORIES,
  SERVICE_MODES,
  isServiceCategory,
  isServiceMode,
} from "@/lib/service-constants"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Services",
  description:
    "Browse approved repair services from verified HandiGo! technicians. Compare starting prices, service modes and coverage before requesting a repair.",
}

export const dynamic = "force-dynamic"

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "price-low", label: "Price: low to high" },
  { value: "price-high", label: "Price: high to low" },
] as const

type ServicesPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

function readParam(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? ""
}

export default async function ServicesPage({
  searchParams,
}: ServicesPageProps) {
  const params = await searchParams
  const rawCategory = readParam(params.category)
  const rawMode = readParam(params.mode)
  const rawSort = readParam(params.sort)

  console.log(params)

  const filters = {
    q: readParam(params.q).slice(0, 80),
    category: isServiceCategory(rawCategory) ? rawCategory : "",
    mode: isServiceMode(rawMode) ? rawMode : "",
    sort: SORT_OPTIONS.some((option) => option.value === rawSort)
      ? rawSort
      : "newest",
  }

  console.log("Filters:", filters)
  const urlSearchParams = new URLSearchParams(filters as Record<string, string>);
  const query = urlSearchParams.toString() ? `?${urlSearchParams.toString()}` : "";
  console.log("Query:", query)


  const services = await getApprovedServices(query)
  const hasFilters = Boolean(
    filters.q ||
      filters.category ||
      filters.mode ||
      filters.sort !== "newest"
  )

  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-border/70">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-20 bg-[radial-gradient(85%_120%_at_50%_0%,#e5efff_0%,rgba(246,248,252,0)_70%)] dark:bg-[radial-gradient(85%_120%_at_50%_0%,#0b2a52_0%,rgba(7,20,38,0)_70%)]"
        />
        <div
          aria-hidden="true"
          className="brand-grid absolute inset-0 -z-10 opacity-60"
        />

        <div className="page-shell py-12 sm:py-16">
          <Badge
            variant="outline"
            className="h-6 gap-1.5 rounded-full border-primary/20 bg-primary/10 px-2.5 text-[9.5px] font-bold tracking-[0.08em] text-primary uppercase"
          >
            <Sparkles className="size-3" />
            Approved &amp; available
          </Badge>

          <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-end">
            <div>
              <h1 className="display-title max-w-3xl text-[2.45rem] leading-[1.02] tracking-[-0.05em] sm:text-5xl">
                Find the right fix,{" "}
                <span className="text-brand-gradient">
                  without the guesswork.
                </span>
              </h1>
              <p className="mt-4 max-w-2xl text-[13px] leading-relaxed text-muted-foreground sm:text-[14px]">
                Browse admin-approved services from verified local technicians.
                Compare starting prices, service modes and coverage before you
                request a repair.
              </p>

              <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[11px] font-medium text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <BadgeCheck className="size-3.5 text-emerald-500" />
                  Admin-approved listings
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="size-3.5 text-primary" />
                  No payment until the job is done
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-3.5 text-sky-500" />
                  Local service areas
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card/80 p-4 shadow-[0_18px_45px_-42px_rgba(7,26,51,0.6)] backdrop-blur">
              <p className="text-[9.5px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
                {hasFilters ? "Matching now" : "Ready to book"}
              </p>
              <p className="mt-1 font-display text-3xl leading-none font-semibold tracking-tight">
                {services.length}
              </p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
                approved service{services.length === 1 ? "" : "s"} across{" "}
                {SERVICE_CATEGORIES.length} repair categories.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="page-shell -mt-5 sm:-mt-7">
        <form
          action="/services"
          method="get"
          className="relative z-10 grid gap-2.5 rounded-2xl border border-border bg-card/95 p-3 shadow-[0_24px_60px_-50px_rgba(7,26,51,0.65)] backdrop-blur md:grid-cols-[minmax(0,1fr)_10rem_10rem_11rem_auto]"
        >
          <div className="relative">
            <label htmlFor="service-search" className="sr-only">
              Search services
            </label>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground/70" />
            <Input
              id="service-search"
              name="q"
              type="search"
              defaultValue={filters.q}
              placeholder="Search title, category or area…"
              className="h-10 rounded-xl pl-9"
            />
          </div>

          <NativeSelect
            id="service-category"
            name="category"
            defaultValue={filters.category}
            aria-label="Filter by category"
            className="w-full [&>select]:h-10 [&>select]:rounded-xl"
          >
            <NativeSelectOption value="">All categories</NativeSelectOption>
            {SERVICE_CATEGORIES.map((category) => (
              <NativeSelectOption key={category} value={category}>
                {category}
              </NativeSelectOption>
            ))}
          </NativeSelect>

          <NativeSelect
            id="service-mode"
            name="mode"
            defaultValue={filters.mode}
            aria-label="Filter by service mode"
            className="w-full [&>select]:h-10 [&>select]:rounded-xl"
          >
            <NativeSelectOption value="">Any service mode</NativeSelectOption>
            {SERVICE_MODES.map((mode) => (
              <NativeSelectOption key={mode} value={mode}>
                {mode}
              </NativeSelectOption>
            ))}
          </NativeSelect>

          <NativeSelect
            id="service-sort"
            name="sort"
            defaultValue={filters.sort}
            aria-label="Sort services"
            className="w-full [&>select]:h-10 [&>select]:rounded-xl"
          >
            {SORT_OPTIONS.map((option) => (
              <NativeSelectOption key={option.value} value={option.value}>
                {option.label}
              </NativeSelectOption>
            ))}
          </NativeSelect>

          <div className="flex items-center gap-2">
            <Button
              type="submit"
              className="h-10 flex-1 rounded-xl px-4 text-[12px] font-semibold md:flex-none"
            >
              <Search className="size-4" />
              Apply
            </Button>
            {hasFilters ? (
              <Link
                href="/services"
                className={cn(
                  buttonVariants({ variant: "ghost" }),
                  "h-10 rounded-xl px-3 text-[12px] font-semibold"
                )}
              >
                Reset
              </Link>
            ) : null}
          </div>
        </form>
      </section>

      <section className="page-shell py-8 sm:py-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold tracking-[0.18em] text-primary uppercase">
              Service catalogue
            </p>
            <h2 className="display-title mt-1.5 text-2xl sm:text-3xl">
              {hasFilters ? "Matching services" : "Available services"}
            </h2>
          </div>
          <p className="text-[11.5px] text-muted-foreground">
            {services.length} approved service
            {services.length === 1 ? "" : "s"}
            {hasFilters ? " match your filters" : " ready to book"}
          </p>
        </div>

        {services.length === 0 ? (
          <Empty className="mt-6 rounded-2xl border border-dashed border-border bg-card/70 py-14">
            <EmptyHeader>
              <EmptyMedia
                variant="icon"
                className="size-11 rounded-2xl bg-primary/10 text-primary"
              >
                {hasFilters ? (
                  <Search className="size-5" />
                ) : (
                  <Wrench className="size-5" />
                )}
              </EmptyMedia>
              <EmptyTitle className="text-base">
                {hasFilters
                  ? "No services match those filters"
                  : "No approved services yet"}
              </EmptyTitle>
              <EmptyDescription className="text-[12px] leading-relaxed">
                {hasFilters
                  ? "Try a different search term, category or service mode — or reset the filters to see everything."
                  : "Our team is reviewing new listings. Check back shortly, or explore what HandiGo! can help with."}
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Link
                href={hasFilters ? "/services" : "/about"}
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "h-9 rounded-xl px-4 text-[11.5px] font-semibold"
                )}
              >
                {hasFilters ? "Clear filters" : "How HandiGo! works"}
                <ArrowRight className="size-3.5" />
              </Link>
            </EmptyContent>
          </Empty>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {services.map((service) => (
              <article
                key={service.id}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-[0_18px_45px_-42px_rgba(7,26,51,0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-[0_24px_55px_-38px_rgba(7,26,51,0.55)]"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-brand-deep">
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-[radial-gradient(120%_120%_at_20%_0%,#173a66_0%,#071a33_70%)]"
                  />
                  <Wrench
                    aria-hidden="true"
                    className="absolute top-1/2 left-1/2 size-14 -translate-x-1/2 -translate-y-1/2 text-white/10"
                  />
                  {service.image ? (
                    <span
                      role="img"
                      aria-label={`${service.title} cover image`}
                      className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-[1.03]"
                      style={{
                        backgroundImage: `url(${JSON.stringify(service.image)})`,
                      }}
                    />
                  ) : null}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-brand-deep/80 via-brand-deep/5 to-transparent"
                  />

                  <Badge className="absolute top-3 left-3 h-6 rounded-full bg-white/90 px-2.5 text-[9.5px] font-bold tracking-[0.08em] text-brand-deep uppercase shadow-sm hover:bg-white">
                    {service.category}
                  </Badge>

                  <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-brand-deep/75 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur">
                    {service.serviceMode === "home-visit" ? (
                      <House className="size-3" />
                    ) : (
                      <Store className="size-3" />
                    )}
                    {service.serviceMode}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <h3 className="font-heading text-[15px] leading-snug font-semibold">
                    <Link
                      href={`/services/${service.id}`}
                      className="rounded-sm transition-colors outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-primary/20"
                    >
                      {service.title}
                    </Link>
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-relaxed text-muted-foreground">
                    {service.description ||
                      "An approved HandiGo! repair service."}
                  </p>

                  <div className="mt-3 grid grid-cols-2 gap-2 text-[10.5px] text-muted-foreground">
                    <span className="flex min-w-0 items-center gap-1.5">
                      <MapPin className="size-3.5 shrink-0 text-primary/70" />
                      <span className="truncate">
                        {service.serviceArea || "Area on request"}
                      </span>
                    </span>
                    <span className="flex min-w-0 items-center gap-1.5">
                      <Clock3 className="size-3.5 shrink-0 text-primary/70" />
                      <span className="truncate">
                        {service.estimatedDuration || "Flexible"}
                      </span>
                    </span>
                  </div>

                  <div className="mt-3 flex items-center gap-1.5 border-t border-border/70 pt-3 text-[10.5px] text-muted-foreground">
                    <UserRound className="size-3.5 shrink-0 text-primary/70" />
                    <span className="truncate">
                      By {service.technicianName || "a HandiGo! technician"}
                    </span>
                  </div>

                  <div className="mt-auto flex items-end justify-between gap-3 pt-4">
                    <div>
                      <p className="text-[9px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                        Starting from
                      </p>
                      <p className="font-display text-lg font-semibold tracking-tight">
                        {formatPrice(service.basePrice)}
                      </p>
                    </div>

                    <Link
                      href={`/services/${service.id}`}
                      className={cn(
                        buttonVariants({ variant: "outline" }),
                        "h-9 rounded-xl px-3 text-[11.5px] font-semibold group-hover:border-primary/30 group-hover:bg-primary group-hover:text-primary-foreground"
                      )}
                    >
                      View details
                      <ArrowRight className="size-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  )
}
