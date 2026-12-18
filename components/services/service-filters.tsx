"use client"

import { useRef, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Loader2, Search } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import {
  SERVICE_CATEGORIES,
  SERVICE_MODES,
  SERVICE_SORT_OPTIONS,
} from "@/lib/service-constants"
import { cn } from "@/lib/utils"

export type ServiceFilterValues = {
  q: string
  category: string
  mode: string
  sort: string
}

export function ServiceFilters({
  filters,
  hasFilters,
}: {
  filters: ServiceFilterValues
  hasFilters: boolean
}) {
  const router = useRouter()
  const formRef = useRef<HTMLFormElement>(null)
  const [isPending, startTransition] = useTransition()

  function navigate(params: URLSearchParams) {
    const search = params.toString()

    startTransition(() => {
      router.push(search ? `/services?${search}` : "/services", {
        scroll: false,
      })
    })
  }

  function readFilters() {
    const form = formRef.current
    const params = new URLSearchParams()

    if (!form) {
      return params
    }

    const data = new FormData(form)
    const q = String(data.get("q") ?? "").trim()
    const category = String(data.get("category") ?? "")
    const mode = String(data.get("mode") ?? "")
    const sort = String(data.get("sort") ?? "newest")

    if (q) params.set("q", q)
    if (category) params.set("category", category)
    if (mode) params.set("mode", mode)
    if (sort && sort !== "newest") params.set("sort", sort)

    return params
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (isPending) {
      return
    }

    navigate(readFilters())
  }

  function handleSelectChange() {
    if (isPending) {
      return
    }

    navigate(readFilters())
  }

  return (
    <form
      key={`${filters.q}|${filters.category}|${filters.mode}|${filters.sort}`}
      ref={formRef}
      action="/services"
      method="get"
      onSubmit={handleSubmit}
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
        onChange={handleSelectChange}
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
        onChange={handleSelectChange}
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
        onChange={handleSelectChange}
        className="w-full [&>select]:h-10 [&>select]:rounded-xl"
      >
        {SERVICE_SORT_OPTIONS.map((option) => (
          <NativeSelectOption key={option.value} value={option.value}>
            {option.label}
          </NativeSelectOption>
        ))}
      </NativeSelect>

      <div className="flex items-center gap-2">
        <Button
          type="submit"
          disabled={isPending}
          className="h-10 flex-1 rounded-xl px-4 text-[12px] font-semibold md:flex-none"
        >
          {isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Search className="size-4" />
          )}
          Apply
        </Button>
        {hasFilters ? (
          <Link
            href="/services"
            scroll={false}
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
  )
}
