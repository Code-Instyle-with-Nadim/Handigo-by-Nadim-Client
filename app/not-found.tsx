import Link from "next/link"
import { ArrowLeft, Search, Wrench } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export default function NotFound() {
  return (
    <section className="page-shell flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
        <Wrench className="size-7" />
      </span>

      <p className="mt-5 text-[10px] font-bold tracking-[0.18em] text-primary uppercase">
        404 · Page not found
      </p>
      <h1 className="display-title mt-2 max-w-lg text-3xl leading-tight sm:text-4xl">
        That page could not be found.
      </h1>
      <p className="mt-3 max-w-md text-[12.5px] leading-relaxed text-muted-foreground">
        The service may have been removed, paused, or is no longer approved. Try
        browsing the current catalogue instead.
      </p>

      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <Link
          href="/services"
          className={cn(buttonVariants(), "h-10 rounded-xl px-4 text-[12px]")}
        >
          <Search className="size-4" />
          Browse services
        </Link>
        <Link
          href="/"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-10 rounded-xl px-4 text-[12px]"
          )}
        >
          <ArrowLeft className="size-4" />
          Back to home
        </Link>
      </div>
    </section>
  )
}
