import { StatTile } from "@/components/common/StatTile"
import { COMPANY_LABEL } from "@/domain/labels"
import type { Totals } from "@/domain/money"
import type { Company } from "@/domain/types"
import { moneyShort } from "@/lib/format"
import { tintBg, type Tint } from "@/lib/tint"
import { cn } from "@/lib/utils"

const TINT: Record<Company, Tint> = { logistics: "rose", roadways: "sky", gujarat: "mint" }

/** One company's bookings at a glance, for the owner. */
export function CompanySummary({ company, totals }: { company: Company; totals: Totals }) {
  return (
    <div className={cn("rounded-2xl p-5", tintBg[TINT[company]])}>
      <div className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-xl bg-white shadow-[0_1px_2px_rgb(0_0_0/0.06)]">
          <img src="/logo-mark.png" alt="" className="size-6" />
        </span>
        <div>
          <p className="font-bold tracking-tight">{COMPANY_LABEL[company]}</p>
          <p className="text-xs text-foreground/60">{totals.count} bookings</p>
        </div>
      </div>
      <dl className="mt-5 grid grid-cols-3 gap-3">
        <StatTile className="bg-white/70 normal-nums" label="Billed" value={moneyShort(totals.bill)} />
        <StatTile className="bg-white/70 normal-nums" label="Freight" value={moneyShort(totals.freight)} />
        <StatTile className="bg-white/70 normal-nums" label="Profit" value={moneyShort(totals.profit)} bad={totals.profit < 0} />
      </dl>
    </div>
  )
}
