import type { Metadata } from "next"
import type { ReactNode } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  ArrowLeft,
  BadgeCheck,
  CalendarCheck,
  CheckCircle2,
  Clock3,
  House,
  MapPin,
  ShieldCheck,
  Sparkles,
  Store,
  Wrench,
} from "lucide-react"

import { RequestRepairPanel } from "@/components/services/request-repair-panel"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { SERVICE_MODE_META } from "@/lib/dashboard-constants"
import { formatPrice } from "@/lib/format"
import {
  getPublicServiceById,
  getTechnicianSummary,
} from "@/lib/public-services"
import { normalizeRole } from "@/lib/roles"
import { getServerSession } from "@/lib/session"

export const dynamic = "force-dynamic"

type ServiceDetailsPageProps = {
  params: Promise<{ id: string }>
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)

  if (parts.length > 1) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }

  return (name.trim() || "HG").slice(0, 2).toUpperCase()
}

function DetailStat({
  icon,
  label,
  value,
}: {
  icon: ReactNode
  label: string
  value: string
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-3.5">
      <span className="grid size-8 place-items-center rounded-xl bg-primary/10 text-primary">
        {icon}
      </span>
      <p className="mt-2 text-[9px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
        {label}
      </p>
      <p className="mt-0.5 text-[12px] leading-snug font-semibold">{value}</p>
    </div>
  )
}

export async function generateMetadata({
  params,
}: ServiceDetailsPageProps): Promise<Metadata> {
  const { id } = await params
  const service = await getPublicServiceById(id)

  if (!service) {
    return { title: "Service not found" }
  }

  const description = service.description.trim()

  return {
    title: service.title,
    description: description
      ? description.slice(0, 155)
      : `Request ${service.title} from a verified HandiGo! technician.`,
  }
}

export default async function ServiceDetailsPage({
  params,
}: ServiceDetailsPageProps) {
  const { id } = await params
  const service = await getPublicServiceById(id)

  if (!service) {
    notFound()
  }

  const [technician, session] = await Promise.all([
    getTechnicianSummary(service),
    getServerSession(),
  ])

  const user = session?.user
  const role = user ? normalizeRole(user.role) : "guest"
  const price = formatPrice(service.basePrice)
  const technicianName = technician.name || "HandiGo! technician"
  const technicianArea =
    technician.area || service.serviceArea || "Service area on request"

  return (
    <>
      <section className="page-shell pt-6">
        <Link
          href="/services"
          className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-muted-foreground transition-colors outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-primary/20"
        >
          <ArrowLeft className="size-3.5" />
          Back to all services
        </Link>
      </section>

      <div className="page-shell grid gap-8 py-6 sm:py-8 lg:grid-cols-[minmax(0,1fr)_23rem] lg:items-start">
        <div className="min-w-0">
          <div className="relative aspect-[16/10] overflow-hidden rounded-3xl bg-brand-deep ring-1 ring-black/5 dark:ring-white/10">
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(120%_120%_at_20%_0%,#173a66_0%,#071a33_72%)]"
            />
            <Wrench
              aria-hidden="true"
              className="absolute top-1/2 left-1/2 size-20 -translate-x-1/2 -translate-y-1/2 text-white/10"
            />
            {service.image ? (
              <span
                role="img"
                aria-label={`${service.title} cover image`}
                className="absolute inset-0 bg-cover bg-center"
                style={{
                  backgroundImage: `url(${JSON.stringify(service.image)})`,
                }}
              />
            ) : null}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-brand-deep/75 via-brand-deep/5 to-transparent"
            />

            <div className="absolute top-4 left-4 flex flex-wrap gap-2">
              <Badge className="h-6 rounded-full bg-white/90 px-2.5 text-[9.5px] font-bold tracking-[0.08em] text-brand-deep uppercase shadow-sm hover:bg-white">
                {service.category}
              </Badge>
              <Badge
                variant="outline"
                className="h-6 gap-1.5 rounded-full border-white/20 bg-brand-deep/65 px-2.5 text-[9.5px] font-bold tracking-[0.08em] text-white uppercase backdrop-blur"
              >
                {service.serviceMode === "home-visit" ? (
                  <House className="size-3" />
                ) : (
                  <Store className="size-3" />
                )}
                {SERVICE_MODE_META[service.serviceMode] ?? service.serviceMode}
              </Badge>
            </div>

            <span className="absolute right-4 bottom-4 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur">
              <BadgeCheck className="size-3.5 text-emerald-300" />
              Approved &amp; available
            </span>
          </div>

          <div className="mt-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="outline"
                className="h-6 gap-1.5 rounded-full border-emerald-500/20 bg-emerald-500/10 px-2.5 text-[9.5px] font-bold tracking-[0.08em] text-emerald-700 uppercase dark:text-emerald-300"
              >
                <BadgeCheck className="size-3" />
                Verified listing
              </Badge>
              <Badge
                variant="secondary"
                className="h-6 rounded-full px-2.5 text-[9.5px] font-bold tracking-[0.08em] uppercase"
              >
                {service.category}
              </Badge>
            </div>

            <h1 className="display-title mt-4 text-[2rem] leading-[1.05] tracking-[-0.045em] sm:text-[2.75rem]">
              {service.title}
            </h1>

            <p className="mt-4 max-w-3xl whitespace-pre-line text-[13px] leading-relaxed text-muted-foreground">
              {service.description ||
                "This technician has not added a full description yet. Request the repair and they will confirm the details with you before the visit."}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <DetailStat
              icon={<Sparkles className="size-4" />}
              label="Starting price"
              value={price}
            />
            <DetailStat
              icon={<Clock3 className="size-4" />}
              label="Estimated time"
              value={service.estimatedDuration || "Flexible"}
            />
            <DetailStat
              icon={
                service.serviceMode === "home-visit" ? (
                  <House className="size-4" />
                ) : (
                  <Store className="size-4" />
                )
              }
              label="Service mode"
              value={SERVICE_MODE_META[service.serviceMode] ?? service.serviceMode}
            />
            <DetailStat
              icon={<MapPin className="size-4" />}
              label="Service area"
              value={service.serviceArea || "On request"}
            />
          </div>

          <div className="mt-6 rounded-2xl border border-border bg-card p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <CalendarCheck className="size-4 text-primary" />
              <h2 className="font-heading text-[14px] font-semibold">
                What happens after you request
              </h2>
            </div>

            <ol className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                {
                  title: "The technician reviews it",
                  copy: "They check the details and confirm they can take the job.",
                },
                {
                  title: "You agree the final price",
                  copy: "Any parts or extras are confirmed before work starts.",
                },
                {
                  title: "The job gets done",
                  copy: "Pay only after the repair is complete and you are happy.",
                },
              ].map((step, index) => (
                <li key={step.title} className="flex gap-2.5">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary/10 text-[10px] font-bold text-primary ring-1 ring-primary/15">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-[11.5px] font-semibold">{step.title}</p>
                    <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted-foreground">
                      {step.copy}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24">
          <Card className="overflow-hidden rounded-2xl border-primary/15 shadow-[0_24px_60px_-50px_rgba(7,26,51,0.65)]">
            <CardHeader className="border-b border-border/70 bg-brand-soft/40">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[9.5px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
                    Starting from
                  </p>
                  <p className="mt-1 font-display text-3xl leading-none font-semibold tracking-tight">
                    {price}
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className="h-6 gap-1.5 rounded-full border-emerald-500/20 bg-emerald-500/10 px-2.5 text-[9px] font-bold tracking-[0.08em] text-emerald-700 uppercase dark:text-emerald-300"
                >
                  <CheckCircle2 className="size-3" />
                  Available
                </Badge>
              </div>
              <p className="text-[10.5px] leading-relaxed text-muted-foreground">
                Final price confirmed with you after inspection.
              </p>
            </CardHeader>

            <CardContent className="space-y-4">
              <ul className="space-y-2.5 text-[11.5px]">
                <li className="flex items-center gap-2 text-muted-foreground">
                  <Clock3 className="size-3.5 shrink-0 text-primary" />
                  <span>
                    Estimated duration:{" "}
                    <span className="font-semibold text-foreground">
                      {service.estimatedDuration || "Flexible"}
                    </span>
                  </span>
                </li>
                <li className="flex items-center gap-2 text-muted-foreground">
                  {service.serviceMode === "home-visit" ? (
                    <House className="size-3.5 shrink-0 text-primary" />
                  ) : (
                    <Store className="size-3.5 shrink-0 text-primary" />
                  )}
                  <span>
                    Service mode:{" "}
                    <span className="font-semibold text-foreground">
                      {SERVICE_MODE_META[service.serviceMode] ?? service.serviceMode}
                    </span>
                  </span>
                </li>
                <li className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="size-3.5 shrink-0 text-primary" />
                  <span>
                    Service area:{" "}
                    <span className="font-semibold text-foreground">
                      {service.serviceArea || "On request"}
                    </span>
                  </span>
                </li>
              </ul>

              <RequestRepairPanel
                serviceId={service.id}
                serviceTitle={service.title}
                role={role}
                customerName={user?.name ?? ""}
                customerEmail={user?.email ?? ""}
                customerPhone={user?.phone ?? ""}
              />
            </CardContent>
          </Card>

          <Card className="rounded-2xl">
            <CardHeader>
              <CardTitle className="text-[15px]">Your technician</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <span className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-2xl bg-brand-deep font-display text-sm font-bold tracking-[0.08em] text-white ring-1 ring-black/[0.08] dark:ring-white/15">
                  {getInitials(technicianName)}
                  {technician.image ? (
                    <span
                      role="img"
                      aria-label={`${technicianName} photo`}
                      className="absolute inset-0 bg-cover bg-center"
                      style={{
                        backgroundImage: `url(${JSON.stringify(
                          technician.image
                        )})`,
                      }}
                    />
                  ) : null}
                </span>

                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold">
                    {technicianName}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-[10.5px] text-muted-foreground">
                    <MapPin className="size-3 shrink-0" />
                    <span className="truncate">{technicianArea}</span>
                  </p>
                </div>
              </div>

              <p className="mt-4 text-[11.5px] leading-relaxed text-muted-foreground">
                {technician.bio ||
                  "This technician has not added a bio yet, but their service has been reviewed and approved by HandiGo!."}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 text-[9.5px] font-semibold text-emerald-700 dark:text-emerald-300">
                  <BadgeCheck className="size-3" />
                  Verified technician
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-primary/15 bg-primary/[0.06] px-2 py-1 text-[9.5px] font-semibold text-primary">
                  <ShieldCheck className="size-3" />
                  Approved listing
                </span>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </>
  )
}
