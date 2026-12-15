import { money } from "@/lib/format"
import { cn } from "@/lib/utils"

const TONE = { due: "text-destructive", settled: "text-emerald-600", plain: "" }

/** A big worked-out amount next to the boxes. null shows a dash. */
export function BalanceText({ amount, tone }: { amount: number | null; tone: keyof typeof TONE }) {
  return <p className={cn("flex h-8 items-center text-lg font-semibold tabular-nums", TONE[tone])}>{money(amount)}</p>
}

/** What is left after this save: red while something is due, green once it is settled. */
export function BalanceLeft({ left, total, topay }: { left: number; total: number; topay: boolean }) {
  if (topay) return <BalanceText amount={null} tone="plain" />
  return <BalanceText amount={Math.max(0, left)} tone={left > 0 ? "due" : total > 0 ? "settled" : "plain"} />
}
