import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarCheck,
  Check,
  CheckCircle2,
  CirclePlay,
  Clock3,
  CreditCard,
  House,
  MapPin,
  Quote,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  Wallet,
  Wrench,
} from "lucide-react"

import { CategoryIcon } from "@/components/site/category-icon"
import { SERVICE_MODE_META } from "@/lib/dashboard-constants"
import { formatPrice, getInitials } from "@/lib/format"
import { getLatestApprovedServices } from "@/lib/public-services"
import {
  HOW_IT_WORKS,
  PLATFORM_STATS,
  SERVICE_CATEGORIES,
  SITE,
  TESTIMONIALS,
  TRUST_STATS,
  WHY_CHOOSE_US,
} from "@/lib/site-data"

export const metadata: Metadata = {
  title: "HandiGo! - Broken Device? Get It Fixed by Verified Technicians",
  description:
    "Find approved repair services for smartphones, laptops, ACs, refrigerators, TVs, washing machines and electrical work. Pay only after your repair is completed.",
}

export const dynamic = "force-dynamic"

const STEP_ICONS = {
  search: Search,
  send: Send,
  wrench: Wrench,
  card: CreditCard,
} as const

const REASON_ICONS = {
  badge: BadgeCheck,
  shield: ShieldCheck,
  wallet: Wallet,
  check: CheckCircle2,
} as const

function readInitials(name: string) {
  return getInitials(name, "HG")
}

export default async function HomePage() {
  const featuredServices = await getLatestApprovedServices(6)

  return (
    <>
      {/* ================================================================
          Hero / Banner
          ================================================================ */}
      <section
        aria-labelledby="hero-heading"
        className="relative isolate overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-20 bg-[radial-gradient(80%_58%_at_50%_0%,#e5efff_0%,rgba(246,248,252,0)_68%)] dark:bg-[radial-gradient(80%_58%_at_50%_0%,#0b2a52_0%,rgba(7,20,38,0)_68%)]"
        />
        <div
          aria-hidden="true"
          className="brand-grid absolute inset-0 -z-10 opacity-70"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-24 -right-28 -z-10 size-[26rem] rounded-full bg-sky-300/20 blur-[100px] dark:bg-sky-500/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-20 left-[8%] -z-10 size-2 rounded-full bg-gold/70"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-44 left-[4%] -z-10 size-1.5 rounded-full bg-primary/40"
        />

        <div className="page-shell grid items-center gap-14 pt-14 pb-16 sm:pt-20 lg:grid-cols-[1.04fr_0.96fr] lg:gap-8 lg:pt-24 lg:pb-24">
          <div className="relative z-10 max-w-[38rem]">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-card/75 py-1.5 pr-3 pl-2 text-[11px] font-semibold text-foreground/75 shadow-[0_2px_10px_-4px_rgba(11,27,52,0.12)] backdrop-blur">
              <span className="grid size-5 place-items-center rounded-full bg-primary text-white">
                <Wrench className="size-2.5" />
              </span>
              Trusted device &amp; home repairs
              <span className="h-3 w-px bg-border" />
              <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                <span className="relative flex size-1.5">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
                </span>
                Pros online now
              </span>
            </div>

            <h1
              id="hero-heading"
              className="display-title mt-6 text-[2.6rem] leading-[1.02] tracking-[-0.05em] sm:text-[3.35rem] lg:text-[3.85rem]"
            >
              Broken Device?{" "}
              <span className="block">
                Get It Fixed by{" "}
                <span className="text-brand-gradient">Verified Technicians.</span>
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-muted-foreground sm:text-[16px]">
              From a cracked smartphone screen to a fridge that won&apos;t cool,
              find admin-approved repair services with upfront starting prices.
              Request a visit, track the job, and pay only after completion.
            </p>

            {/* Search box -> /services?q=... */}
            <form
              action="/services"
              method="get"
              role="search"
              className="mt-8 flex flex-col gap-2 rounded-2xl border border-border/80 bg-card/90 p-2 shadow-[0_22px_50px_-38px_rgba(7,26,51,0.65)] backdrop-blur sm:flex-row sm:items-center"
            >
              <label htmlFor="home-search" className="sr-only">
                Search repair services
              </label>
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground/70" />
                <input
                  id="home-search"
                  name="q"
                  type="search"
                  placeholder="Search device or repair, e.g. iPhone, AC, washing machine..."
                  className="h-11 w-full rounded-xl border-0 bg-transparent pr-3 pl-10 text-[13px] text-foreground outline-none placeholder:text-muted-foreground/70 focus-visible:ring-2 focus-visible:ring-primary/30"
                />
              </div>
              <button
                type="submit"
                className="group inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[linear-gradient(135deg,#2f6df6_0%,#1e56e0_56%,#173fb8_100%)] px-5 text-[13px] font-semibold text-white shadow-[0_14px_28px_-16px_rgba(37,99,235,0.95)] transition-all outline-none hover:brightness-110 focus-visible:ring-3 focus-visible:ring-primary/35 active:translate-y-px"
              >
                Search services
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11.5px] font-medium text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="size-4 text-primary" />
                Pay after completion
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BadgeCheck className="size-4 text-emerald-500" />
                Admin-approved listings
              </span>
              <Link
                href="/services"
                className="group inline-flex items-center gap-1 text-primary underline-offset-4 hover:underline"
              >
                Browse all services
                <ArrowUpRight className="size-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>

            <div className="mt-8 flex flex-col gap-2.5 sm:flex-row">
              <Link
                href="/services"
                className="group inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[linear-gradient(135deg,#2f6df6_0%,#1e56e0_56%,#173fb8_100%)] px-6 text-[13.5px] font-semibold text-white shadow-[0_16px_32px_-16px_rgba(37,99,235,0.95)] transition-all outline-none hover:brightness-110 hover:shadow-[0_20px_38px_-16px_rgba(37,99,235,0.8)] focus-visible:ring-3 focus-visible:ring-primary/35 active:translate-y-px"
              >
                Find a technician
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="#how-it-works"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-border bg-card/70 px-6 text-[13.5px] font-semibold text-foreground shadow-[0_1px_2px_rgba(11,27,52,0.04)] backdrop-blur transition-all outline-none hover:border-primary/25 hover:bg-brand-soft hover:text-primary focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
              >
                <CirclePlay className="size-[17px]" />
                How it works
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2">
                  {[
                    ["MJ", "from-sky-500 to-blue-600"],
                    ["AR", "from-amber-400 to-orange-500"],
                    ["TK", "from-emerald-500 to-teal-600"],
                  ].map(([initials, gradient]) => (
                    <span
                      key={initials}
                      className={`grid size-8 place-items-center rounded-full bg-gradient-to-br ${gradient} font-display text-[9px] font-bold text-white ring-2 ring-background`}
                    >
                      {initials}
                    </span>
                  ))}
                  <span className="grid size-8 place-items-center rounded-full bg-brand-deep font-display text-[8.5px] font-bold text-white ring-2 ring-background">
                    12k
                  </span>
                </div>
                <div>
                  <div className="flex items-center gap-0.5 text-gold">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star key={index} className="size-3 fill-current" />
                    ))}
                    <span className="ml-1 text-[11px] font-bold text-foreground">
                      4.9
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    From 2,400+ reviewed visits
                  </p>
                </div>
              </div>

              <span
                aria-hidden="true"
                className="hidden h-8 w-px bg-border sm:block"
              />

              <div className="flex items-center gap-2 text-[11.5px] font-medium text-muted-foreground">
                <ShieldCheck className="size-4 text-primary" />
                Vetted, insured &amp; guaranteed
              </div>
            </div>
          </div>

          {/* Hero illustration / dispatch panel */}
          <div className="relative mx-auto w-full max-w-[28rem] lg:ml-auto">
            <div
              aria-hidden="true"
              className="absolute -inset-6 -z-10 rounded-[3rem] bg-[radial-gradient(circle_at_50%_45%,rgba(56,189,248,0.28),transparent_65%)] blur-2xl"
            />

            <div className="relative overflow-hidden rounded-[1.9rem] border border-white/10 bg-[linear-gradient(155deg,#0d315f_0%,#071e3d_48%,#04101f_100%)] p-4 shadow-[0_40px_90px_-36px_rgba(4,18,38,0.65)] sm:p-5">
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-[0.12] [background-image:linear-gradient(to_right,#9ecbff_1px,transparent_1px),linear-gradient(to_bottom,#9ecbff_1px,transparent_1px)] [background-size:38px_38px] [mask-image:linear-gradient(to_bottom,black,transparent_75%)]"
              />
              <div
                aria-hidden="true"
                className="absolute -top-16 left-1/2 h-52 w-72 -translate-x-1/2 rounded-full bg-sky-400/20 blur-3xl"
              />

              <div className="relative flex items-center justify-between gap-3 px-1 pb-4">
                <div className="flex items-center gap-2">
                  <span className="relative flex size-1.5">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                    <span className="relative inline-flex size-1.5 rounded-full bg-emerald-400" />
                  </span>
                  <span className="text-[10px] font-bold tracking-[0.16em] text-white/60 uppercase">
                    HandiGo! dispatch
                  </span>
                </div>
                <span className="rounded-full border border-white/10 bg-white/[0.055] px-2.5 py-1 font-mono text-[9px] tracking-[0.08em] text-white/45">
                  SF &middot; 94105
                </span>
              </div>

              <div className="relative grid place-items-center rounded-[1.35rem] border border-white/10 bg-white/[0.035] py-7">
                <div className="animate-float-soft relative">
                  <div
                    aria-hidden="true"
                    className="absolute inset-5 rounded-full bg-sky-400/30 blur-2xl"
                  />
                  <Image
                    src="/assets/handigo-mark.png"
                    alt="The HandiGo! app mark: a laptop with a wrench and gear"
                    width={210}
                    height={210}
                    priority
                    className="relative rounded-[2rem] shadow-[0_24px_50px_-24px_rgba(0,0,0,0.7)] ring-1 ring-white/15"
                  />
                </div>

                <div className="mt-5 flex items-center gap-1.5 rounded-full border border-white/10 bg-[#06172e]/80 px-3 py-1.5 text-[10px] font-medium text-white/60 backdrop-blur">
                  <BadgeCheck className="size-3 text-sky-300" />
                  Every pro is background-checked
                </div>
              </div>

              <div className="relative mt-3 grid grid-cols-[1fr_auto] items-center gap-3 rounded-[1.1rem] border border-white/10 bg-white/[0.055] p-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-sky-400 to-blue-600 font-display text-[10px] font-bold text-white">
                    MK
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[11.5px] font-semibold text-white">
                      Marcus is on the way
                    </p>
                    <p className="truncate text-[10px] text-white/45">
                      Appliance repair &middot; 4.9 &middot; 6 yrs experience
                    </p>
                  </div>
                </div>
                <div className="rounded-lg bg-emerald-400/10 px-2 py-1 text-right">
                  <p className="font-mono text-[9px] tracking-[0.08em] text-emerald-300/70 uppercase">
                    ETA
                  </p>
                  <p className="text-[11px] font-bold text-emerald-300">12 min</p>
                </div>
              </div>
            </div>

            <div className="absolute -top-4 -right-2 hidden animate-in items-center gap-2 rounded-xl border border-border/80 bg-card/95 px-3 py-2.5 shadow-[0_18px_40px_-20px_rgba(4,18,38,0.35)] backdrop-blur slide-in-from-right-4 duration-700 sm:flex">
              <span className="grid size-7 place-items-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Check className="size-3.5" />
              </span>
              <div>
                <p className="text-[10.5px] font-semibold">Repair completed</p>
                <p className="text-[9px] text-muted-foreground">
                  Paid after service
                </p>
              </div>
            </div>

            <div className="absolute -bottom-14 -left-4 hidden animate-in items-center gap-2.5 rounded-xl border border-border/80 bg-card/95 px-3 py-2.5 shadow-[0_18px_40px_-20px_rgba(4,18,38,0.35)] backdrop-blur slide-in-from-left-4 duration-700 sm:flex">
              <span className="grid size-8 place-items-center rounded-full bg-gold-soft text-gold">
                <CalendarCheck className="size-4" />
              </span>
              <div>
                <p className="text-[10.5px] font-semibold">
                  Next available slot
                </p>
                <p className="text-[9px] text-muted-foreground">
                  Today &middot; 2:30 PM
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust stats strip */}
      <section
        aria-label="HandiGo! platform statistics"
        className="border-y border-border/70 bg-card/55 backdrop-blur"
      >
        <div className="page-shell grid grid-cols-2 divide-x divide-border/70 md:grid-cols-4">
          {TRUST_STATS.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col items-center gap-1 px-4 py-6 text-center md:py-7"
            >
              <span className="font-display text-2xl font-semibold tracking-[-0.04em] sm:text-[1.7rem]">
                {stat.value}
              </span>
              <span className="text-[10.5px] font-medium tracking-[0.06em] text-muted-foreground uppercase">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ================================================================
          Featured Services (dynamic: 6 latest approved & available)
          ================================================================ */}
      <section
        id="featured-services"
        aria-labelledby="featured-heading"
        className="page-shell scroll-mt-24 py-16 sm:py-20"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-[10.5px] font-bold tracking-[0.18em] text-primary uppercase">
              <Sparkles className="size-3.5" />
              Featured services
            </p>
            <h2
              id="featured-heading"
              className="display-title mt-3 text-3xl tracking-[-0.045em] sm:text-[2.4rem]"
            >
              Latest approved repairs,
              <span className="text-brand-gradient"> ready to book.</span>
            </h2>
            <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
              Freshly listed services from verified technicians. Every card shows
              the starting price, service mode and technician so you know what to
              expect before sending a request.
            </p>
          </div>
          <Link
            href="/services"
            className="group inline-flex w-fit shrink-0 items-center gap-1.5 text-[12.5px] font-semibold text-primary"
          >
            View all services
            <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>

        {featuredServices.length === 0 ? (
          <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-border bg-card/70 px-6 py-14 text-center">
            <span className="grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">
              <Wrench className="size-5" />
            </span>
            <h3 className="mt-4 font-display text-lg font-semibold tracking-[-0.02em]">
              New services are being reviewed
            </h3>
            <p className="mt-2 max-w-md text-[12.5px] leading-relaxed text-muted-foreground">
              Approved technician listings will appear here automatically. In the
              meantime, you can browse the full catalogue or learn how HandiGo!
              works.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <Link
                href="/services"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-primary px-4 text-[12px] font-semibold text-primary-foreground transition-all hover:brightness-110"
              >
                Browse services
                <ArrowRight className="size-3.5" />
              </Link>
              <Link
                href="#how-it-works"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border bg-card px-4 text-[12px] font-semibold text-foreground transition-all hover:border-primary/25 hover:bg-brand-soft hover:text-primary"
              >
                How HandiGo! works
              </Link>
            </div>
          </div>
        ) : (
          <ul className="mt-8 grid list-none grid-cols-1 gap-5 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {featuredServices.map((service) => (
              <li key={service.id} className="h-full min-w-0">
                <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-[0_18px_45px_-42px_rgba(7,26,51,0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-[0_24px_55px_-38px_rgba(7,26,51,0.55)]">
                  <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-brand-deep">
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

                    <span className="absolute top-3 left-3 inline-flex h-6 items-center rounded-full bg-white/90 px-2.5 text-[9.5px] font-bold tracking-[0.08em] text-brand-deep uppercase shadow-sm">
                      {service.category}
                    </span>

                    <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-brand-deep/75 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur">
                      {service.serviceMode === "home-visit" ? (
                        <House className="size-3" />
                      ) : (
                        <Store className="size-3" />
                      )}
                      {SERVICE_MODE_META[service.serviceMode] ??
                        service.serviceMode}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="line-clamp-2 min-h-[2.6em] font-heading text-[15px] leading-snug font-semibold">
                      <Link
                        href={`/services/${service.id}`}
                        className="rounded-sm transition-colors outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-primary/20"
                      >
                        {service.title}
                      </Link>
                    </h3>
                    <p className="mt-1.5 line-clamp-2 min-h-[2.9em] text-[11.5px] leading-relaxed text-muted-foreground">
                      {service.description ||
                        "An approved HandiGo! repair service."}
                    </p>

                    <div className="mt-3 flex items-center gap-2 border-t border-border/70 pt-3">
                      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-soft font-display text-[9px] font-bold text-primary">
                        {readInitials(service.technicianName)}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[9px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                          Technician
                        </p>
                        <p className="truncate text-[11.5px] font-semibold text-foreground">
                          {service.technicianName || "HandiGo! technician"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-auto flex items-end justify-between gap-3 pt-4">
                      <div className="min-w-0">
                        <p className="text-[9px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                          Starting from
                        </p>
                        <p className="font-display text-lg font-semibold tracking-tight">
                          {formatPrice(service.basePrice)}
                        </p>
                      </div>

                      <Link
                        href={`/services/${service.id}`}
                        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-[11.5px] font-semibold text-foreground transition-all outline-none group-hover:border-primary/30 group-hover:bg-primary group-hover:text-primary-foreground focus-visible:ring-3 focus-visible:ring-primary/25"
                      >
                        View Details
                        <ArrowRight className="size-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ================================================================
          Extra Section 1: How HandiGo! Works (4-step flow)
          ================================================================ */}
      <section
        id="how-it-works"
        aria-labelledby="how-it-works-heading"
        className="relative isolate scroll-mt-24 overflow-hidden border-y border-border/70 bg-card/45"
      >
        <div
          aria-hidden="true"
          className="brand-grid absolute inset-0 -z-10 opacity-50"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-64 w-[34rem] -translate-x-1/2 rounded-full bg-sky-300/20 blur-[100px] dark:bg-sky-500/10"
        />

        <div className="page-shell py-16 sm:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <p className="inline-flex items-center gap-2 text-[10.5px] font-bold tracking-[0.18em] text-primary uppercase">
              <span className="size-1.5 rounded-full bg-gold" />
              How HandiGo! works
            </p>
            <h2
              id="how-it-works-heading"
              className="display-title mt-3 text-3xl tracking-[-0.045em] sm:text-[2.4rem]"
            >
              Four simple steps from{" "}
              <span className="text-brand-gradient">broken to fixed.</span>
            </h2>
            <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
              No phone tag, no hidden fees. Find a service, send your request,
              let a verified technician handle the repair, and pay after it&apos;s
              done.
            </p>
          </div>

          <ol className="relative mt-10 grid list-none grid-cols-1 gap-5 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((step, index) => {
              const Icon = STEP_ICONS[step.icon]

              return (
                <li key={step.step} className="relative h-full">
                  <div className="relative flex h-full flex-col rounded-2xl border border-border/80 bg-card p-5 shadow-[0_18px_45px_-42px_rgba(7,26,51,0.55)] transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/25">
                    <div className="flex items-center justify-between">
                      <span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
                        <Icon className="size-5" />
                      </span>
                      <span className="font-display text-2xl font-bold tracking-[-0.05em] text-muted-foreground/25">
                        {step.step}
                      </span>
                    </div>

                    <h3 className="mt-4 font-display text-[15px] font-semibold tracking-[-0.02em]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">
                      {step.description}
                    </p>

                    {index < HOW_IT_WORKS.length - 1 ? (
                      <span
                        aria-hidden="true"
                        className="absolute top-1/2 -right-[18px] z-10 hidden size-6 -translate-y-1/2 rotate-45 place-items-center rounded-md border border-border bg-card text-muted-foreground lg:grid"
                      >
                        <ArrowRight className="size-3.5 -rotate-45" />
                      </span>
                    ) : null}
                  </div>
                </li>
              )
            })}
          </ol>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/services"
              className="group inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[linear-gradient(135deg,#2f6df6_0%,#1e56e0_56%,#173fb8_100%)] px-5 text-[12.5px] font-semibold text-white shadow-[0_14px_28px_-16px_rgba(37,99,235,0.95)] transition-all outline-none hover:brightness-110 focus-visible:ring-3 focus-visible:ring-primary/35 active:translate-y-px"
            >
              Find a service
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-muted-foreground">
              <ShieldCheck className="size-4 text-primary" />
              No advance payment &mdash; pay after completion
            </span>
          </div>
        </div>
      </section>

      {/* ================================================================
          Extra Section 2: Popular Categories & Why Choose Us
          ================================================================ */}
      <section
        id="why-choose-us"
        aria-labelledby="why-us-heading"
        className="page-shell scroll-mt-24 py-16 sm:py-20"
      >
        {/* Popular Categories */}
        <div id="categories" className="scroll-mt-24">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="flex items-center gap-2 text-[10.5px] font-bold tracking-[0.18em] text-primary uppercase">
                <span className="size-1.5 rounded-full bg-gold" />
                Popular categories
              </p>
              <h2
                id="why-us-heading"
                className="display-title mt-3 text-3xl tracking-[-0.045em] sm:text-[2.4rem]"
              >
                One place for every device
                <span className="text-brand-gradient"> in your home.</span>
              </h2>
              <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
                Pick a category to open matching approved services with starting
                prices and service modes.
              </p>
            </div>
            <Link
              href="/services"
              className="group inline-flex w-fit shrink-0 items-center gap-1.5 text-[12.5px] font-semibold text-primary"
            >
              Explore the catalogue
              <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="mt-8 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICE_CATEGORIES.map((category) => (
              <Link
                key={category.slug}
                href={`/services?category=${encodeURIComponent(category.name)}`}
                aria-label={`View ${category.name} repair services`}
                className="group relative overflow-hidden rounded-2xl border border-border/80 bg-card p-5 shadow-[0_1px_2px_rgba(11,27,52,0.03)] transition-all duration-300 outline-none hover:-translate-y-1 hover:border-primary/20 hover:shadow-[0_24px_50px_-30px_rgba(11,27,52,0.35)] focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
              >
                <div className="flex items-start justify-between">
                  <span className="grid size-11 place-items-center rounded-xl bg-brand-soft text-primary transition-all duration-300 group-hover:bg-primary group-hover:text-primary-foreground group-hover:shadow-[0_10px_20px_-10px_rgba(37,99,235,0.7)]">
                    <CategoryIcon icon={category.icon} />
                  </span>
                  <span className="grid size-7 place-items-center rounded-full border border-border/70 text-muted-foreground/50 transition-all duration-300 group-hover:border-primary/15 group-hover:bg-brand-soft group-hover:text-primary">
                    <ArrowUpRight className="size-3.5" />
                  </span>
                </div>
                <h3 className="mt-4 font-display text-[15px] font-semibold tracking-[-0.02em]">
                  {category.name}
                </h3>
                <p className="mt-1 line-clamp-2 min-h-[2.6em] text-[12px] leading-relaxed text-muted-foreground">
                  {category.blurb}
                </p>
                <div className="mt-4 flex items-center gap-2 border-t border-border/60 pt-3 text-[10.5px] font-medium text-muted-foreground">
                  <span className="size-1 rounded-full bg-gold" />
                  From {formatPrice(category.from)}
                  <span className="ml-auto text-[10px] text-primary opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    View services
                  </span>
                </div>
              </Link>
            ))}

            {/* Fill card to complete the 4-column grid */}
            <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-primary/15 bg-[linear-gradient(150deg,#10356a_0%,#071e3d_58%,#04101f_100%)] p-5 text-white shadow-[0_24px_50px_-34px_rgba(4,18,38,0.7)]">
              <div
                aria-hidden="true"
                className="absolute -top-10 -right-10 size-36 rounded-full bg-sky-400/20 blur-2xl"
              />
              <div className="relative">
                <span className="grid size-10 place-items-center rounded-xl bg-white/10 text-sky-300">
                  <Sparkles className="size-5" />
                </span>
                <h3 className="mt-4 font-display text-[15px] font-semibold tracking-[-0.02em]">
                  Don&apos;t see your device?
                </h3>
                <p className="mt-1 text-[12px] leading-relaxed text-slate-300/80">
                  Browse the full catalogue to see every approved repair and
                  service area.
                </p>
              </div>
              <Link
                href="/services"
                className="relative mt-4 inline-flex h-9 w-fit items-center gap-1.5 rounded-xl bg-white px-3.5 text-[11.5px] font-semibold text-brand-deep transition-all hover:bg-sky-50"
              >
                View all services
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Why Choose Us + platform stats */}
        <div className="mt-16 grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-stretch">
          <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-[0_24px_60px_-52px_rgba(7,26,51,0.65)] sm:p-8">
            <p className="flex items-center gap-2 text-[10.5px] font-bold tracking-[0.18em] text-primary uppercase">
              <span className="size-1.5 rounded-full bg-gold" />
              Why choose HandiGo!
            </p>
            <h3 className="display-title mt-3 text-2xl tracking-[-0.04em] sm:text-[1.9rem]">
              Trusted repairs without the runaround.
            </h3>
            <p className="mt-3 max-w-xl text-[13px] leading-relaxed text-muted-foreground">
              HandiGo! keeps every repair transparent &mdash; from verified
              technicians and upfront starting prices to payments that only
              happen after the job is marked complete.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {WHY_CHOOSE_US.map((reason) => {
                const Icon = REASON_ICONS[reason.icon]

                return (
                  <div
                    key={reason.title}
                    className="rounded-2xl border border-border/70 bg-background/40 p-4"
                  >
                    <span className="grid size-9 place-items-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="size-4" />
                    </span>
                    <h4 className="mt-3 font-display text-[13.5px] font-semibold tracking-[-0.01em]">
                      {reason.title}
                    </h4>
                    <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted-foreground">
                      {reason.description}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="relative isolate flex flex-col overflow-hidden rounded-3xl bg-[linear-gradient(155deg,#0d315f_0%,#071e3d_50%,#04101f_100%)] p-6 text-white shadow-[0_34px_80px_-38px_rgba(4,18,38,0.75)] sm:p-8">
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 opacity-[0.1] [background-image:linear-gradient(to_right,#9ecbff_1px,transparent_1px),linear-gradient(to_bottom,#9ecbff_1px,transparent_1px)] [background-size:40px_40px]"
            />
            <div
              aria-hidden="true"
              className="absolute -top-16 right-0 -z-10 size-52 rounded-full bg-sky-400/20 blur-3xl"
            />

            <p className="flex items-center gap-2 text-[10.5px] font-bold tracking-[0.18em] text-sky-300 uppercase">
              <span className="size-1.5 rounded-full bg-gold" />
              Platform at a glance
            </p>
            <h3 className="display-title mt-3 text-2xl tracking-[-0.04em]">
              Numbers that keep us honest.
            </h3>

            <div className="mt-6 grid grid-cols-2 gap-3">
              {PLATFORM_STATS.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-white/10 bg-white/[0.055] p-4 backdrop-blur"
                >
                  <p className="font-display text-2xl font-semibold tracking-[-0.04em] text-white">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-[10.5px] leading-snug text-slate-300/75">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-4">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-emerald-400/15 text-emerald-300">
                <Wallet className="size-4" />
              </span>
              <div>
                <p className="text-[12.5px] font-semibold text-white">
                  Pay after service, every time
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-300/75">
                  Checkout opens only after your technician marks the repair
                  complete, so your money stays with you until the job is done.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Customer testimonials */}
        <div className="mt-14">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="flex items-center gap-2 text-[10.5px] font-bold tracking-[0.18em] text-primary uppercase">
                <Quote className="size-3.5" />
                Customer stories
              </p>
              <h3 className="display-title mt-2 text-2xl tracking-[-0.04em] sm:text-[1.9rem]">
                Real repairs, happy homes.
              </h3>
            </div>
            <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-muted-foreground">
              <span className="flex items-center gap-0.5 text-gold">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star key={index} className="size-3.5 fill-current" />
                ))}
              </span>
              4.9 average from verified reviews
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {TESTIMONIALS.map((testimonial) => (
              <figure
                key={testimonial.name}
                className="flex h-full flex-col rounded-2xl border border-border/80 bg-card p-5 shadow-[0_18px_45px_-42px_rgba(7,26,51,0.55)]"
              >
                <div className="flex items-center gap-0.5 text-gold">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star key={index} className="size-3.5 fill-current" />
                  ))}
                </div>
                <blockquote className="mt-3 flex-1 text-[12.5px] leading-relaxed text-foreground/85">
                  &ldquo;{testimonial.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-3 border-t border-border/70 pt-4">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-soft font-display text-[10px] font-bold text-primary">
                    {readInitials(testimonial.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] font-semibold">
                      {testimonial.name}
                    </p>
                    <p className="truncate text-[10.5px] text-muted-foreground">
                      {testimonial.service} &middot; {testimonial.area}
                    </p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          Final CTA banner
          ================================================================ */}
      <section className="page-shell pb-16 sm:pb-20">
        <div className="relative isolate overflow-hidden rounded-3xl bg-brand-deep px-6 py-10 text-white sm:px-10 sm:py-12">
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[radial-gradient(60%_120%_at_80%_0%,rgba(56,189,248,0.22),transparent_60%)]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 opacity-[0.08] [background-image:linear-gradient(to_right,#9ecbff_1px,transparent_1px),linear-gradient(to_bottom,#9ecbff_1px,transparent_1px)] [background-size:44px_44px]"
          />
          <div className="flex flex-col items-start justify-between gap-7 md:flex-row md:items-center">
            <div className="max-w-xl">
              <p className="flex items-center gap-2 text-[10.5px] font-bold tracking-[0.18em] text-sky-300 uppercase">
                <span className="size-1.5 rounded-full bg-gold" />
                Don&apos;t put it off
              </p>
              <h2 className="display-title mt-3 text-3xl tracking-[-0.045em] sm:text-[2.35rem]">
                Something broken? Let&apos;s fix it today.
              </h2>
              <p className="mt-3 text-[13px] leading-relaxed text-slate-400">
                Tell us what&apos;s wrong and choose from admin-approved repair
                services. No call-outs, no guesswork, no payment until
                it&apos;s fixed.
              </p>
              <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <Clock3 className="size-3.5 text-sky-300" />
                  {SITE.hours}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-3.5 text-sky-300" />
                  {SITE.address}
                </span>
              </p>
            </div>
            <Link
              href="/services"
              className="group inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 text-[13px] font-semibold text-brand-deep shadow-[0_12px_28px_-14px_rgba(0,0,0,0.5)] transition-all outline-none hover:bg-sky-50 focus-visible:ring-3 focus-visible:ring-white/40 active:translate-y-px"
            >
              Find a service
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
