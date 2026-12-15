import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { tintBg, type Tint } from "@/lib/tint"

interface Props {
  label: string
  value: ReactNode
  tint?: Tint
  /** Show the value in red */
  bad?: boolean
  note?: ReactNode
  className?: string
}

/** Small label-and-amount tile. Put these inside a <dl>. */
export function StatTile({ label, value, tint, bad, note, className }: Props) {
  return (
    <div className={cn("rounded-xl px-3 py-2.5", tint && tintBg[tint], className)}>
      <dt className="text-xs text-foreground/60">{label}</dt>
      <dd className={cn("font-bold tracking-tight tabular-nums", bad && "text-destructive")}>{value}</dd>
      {note && <dd className="text-xs text-foreground/60 tabular-nums">{note}</dd>}
    </div>
  )
}
