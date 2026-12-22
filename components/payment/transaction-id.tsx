"use client"

import { useEffect, useState } from "react"
import { Check, Copy } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"

export function TransactionId({ value }: { value: string }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) {
      return
    }

    const timer = window.setTimeout(() => setCopied(false), 1800)

    return () => window.clearTimeout(timer)
  }, [copied])

  async function handleCopy() {
    if (!value) {
      return
    }

    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard is not available")
      }

      await navigator.clipboard.writeText(value)
      setCopied(true)
      toast.success("Transaction ID copied")
    } catch {
      toast.error("Could not copy. Select the transaction ID and copy it.")
    }
  }

  return (
    <div className="flex items-center gap-2 rounded-xl border border-border/70 bg-muted/30 px-3 py-2">
      <code
        title={value}
        className="min-w-0 flex-1 truncate font-mono text-[11.5px] font-semibold tracking-[0.01em] text-foreground"
      >
        {value}
      </code>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={handleCopy}
        disabled={!value}
        aria-label="Copy transaction ID"
        className="h-7 shrink-0 gap-1 rounded-lg px-2 text-[10.5px] font-semibold"
      >
        {copied ? (
          <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <Copy className="size-3" />
        )}
        {copied ? "Copied" : "Copy"}
      </Button>
    </div>
  )
}
