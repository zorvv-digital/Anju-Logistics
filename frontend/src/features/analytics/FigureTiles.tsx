import { ArrowDownCircle, FileText, IndianRupee, Truck } from "lucide-react"
import { StatCard } from "@/components/common/StatCard"
import { change, rangeLabel } from "@/domain/analytics"
import { profitMargin, type Totals } from "@/domain/money"
import { moneyShort } from "@/lib/format"
import { cn } from "@/lib/utils"

interface Props {
  now: Totals
  before: Totals
  /** "last month"; null when there is nothing to compare with */
  beforeName: string | null
  since: string
}

/** The five headline figures for the period. */
export function FigureTiles({ now, before, beforeName, since }: Props) {
  const compare = (figure: "count" | "bill" | "profit") => beforeName && <Delta now={now[figure]} before={before[figure]} vs={beforeName} />
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
      <StatCard label="Bookings" value={String(now.count)} icon={FileText} tint="lavender" hint={compare("count") ?? `Since ${rangeLabel("custom", { from: since, to: since })}`} />
      <StatCard label="Billed" value={moneyShort(now.bill)} icon={IndianRupee} tint="rose" hint={compare("bill") ?? `${moneyShort(now.count ? now.bill / now.count : 0)} per booking`} />
      <StatCard
        label="Received"
        value={moneyShort(now.received)}
        icon={ArrowDownCircle}
        tint="mint"
        hint={now.toCollect > 0 ? `${moneyShort(now.toCollect)} still to collect` : "All collected"}
      />
      <StatCard label="Freight" value={moneyShort(now.freight)} icon={Truck} tint="sky" hint={now.toPayOwner > 0 ? `${moneyShort(now.toPayOwner)} still to pay` : "All paid"} />
      <StatCard
        label="Profit"
        value={moneyShort(now.profit)}
        icon={IndianRupee}
        tint="cream"
        className="col-span-2 lg:col-span-1"
        tone={now.profit < 0 ? "bad" : "default"}
        hint={
          <>
            {Math.round(profitMargin(now) * 100)}% margin
            {beforeName && <> · {compare("profit")}</>}
          </>
        }
      />
    </div>
  )
}

/** "▲ 12% vs last month", green for a rise and red for a fall. */
function Delta({ now, before, vs }: { now: number; before: number; vs: string }) {
  const c = change(now, before)
  if (c === null) return <span>Nothing {vs} to compare</span>
  const percent = Math.round(c * 100)
  if (percent === 0) return <span>Same as {vs}</span>
  return (
    <span>
      <span className={cn("font-medium", c > 0 ? "text-emerald-600" : "text-destructive")}>
        {c > 0 ? "▲" : "▼"} {`${Math.abs(percent)}%`}
      </span>{" "}
      vs {vs}
    </span>
  )
}
