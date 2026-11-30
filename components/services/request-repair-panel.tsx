import Link from "next/link"
import { LockKeyhole, ShieldAlert, UserRound } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { RepairRequestForm } from "@/components/services/repair-request-form"
import type { UserRole } from "@/lib/roles"
import { cn } from "@/lib/utils"

type RequestRepairPanelProps = {
  serviceId: string
  serviceTitle: string
  role: "guest" | UserRole
  customerName?: string
  customerEmail?: string
  customerPhone?: string
}

export function RequestRepairPanel({
  serviceId,
  serviceTitle,
  role,
  customerName = "",
  customerEmail = "",
  customerPhone = "",
}: RequestRepairPanelProps) {
  if (role === "guest") {
    const redirectTo = `/services/${serviceId}`
    const signInHref = `/sign-in?redirect=${encodeURIComponent(redirectTo)}`
    const signUpHref = `/sign-up?redirect=${encodeURIComponent(redirectTo)}`

    return (
      <div className="space-y-3">
        <Link
          href={signInHref}
          className={cn(
            buttonVariants(),
            "h-11 w-full rounded-xl bg-[linear-gradient(135deg,#2f6df6_0%,#1e56e0_56%,#173fb8_100%)] px-5 text-[12.5px] font-semibold text-white shadow-[0_14px_28px_-14px_rgba(37,99,235,0.9)] transition-all hover:brightness-110 focus-visible:ring-3 focus-visible:ring-primary/35"
          )}
        >
          <UserRound className="size-4" />
          Sign in to request a repair
        </Link>

        <p className="text-center text-[10.5px] leading-relaxed text-muted-foreground">
          You will come right back to this service after signing in. New to
          HandiGo!?{" "}
          <Link
            href={signUpHref}
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Create a customer account
          </Link>
          .
        </p>
      </div>
    )
  }

  if (role !== "customer") {
    return (
      <div className="space-y-3">
        <Button
          type="button"
          disabled
          className="h-11 w-full rounded-xl px-5 text-[12.5px] font-semibold"
        >
          <LockKeyhole className="size-4" />
          Request repair
        </Button>

        <div className="flex items-start gap-2 rounded-xl border border-amber-500/20 bg-amber-500/[0.06] p-3 text-[10.5px] leading-relaxed text-amber-800 dark:text-amber-200">
          <ShieldAlert className="mt-0.5 size-3.5 shrink-0" />
          <p>
            <span className="font-semibold">
              Only customers can request a repair.
            </span>{" "}
            You are signed in as {role === "admin" ? "an admin" : "a technician"}
            . Switch to a customer account to book this service.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <RepairRequestForm
        serviceId={serviceId}
        serviceTitle={serviceTitle}
        customerName={customerName}
        customerEmail={customerEmail}
        defaultPhone={customerPhone}
      />

      <p className="text-center text-[10.5px] leading-relaxed text-muted-foreground">
        Free to request · No payment until the work is done.
      </p>
    </div>
  )
}
