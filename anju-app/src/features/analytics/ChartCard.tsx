import { BarChart3, Table2 } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { series, type PeriodKind, type Range } from "@/domain/analytics"
import type { Totals } from "@/domain/money"
import { PERIOD_KINDS } from "@/domain/period"
import type { Lr } from "@/domain/types"
import { money } from "@/lib/format"
import { cn } from "@/lib/utils"
import { AreaChart, type ChartSeries } from "./AreaChart"
import { BILLED_COLOR } from "./colors"
import { FiguresTable } from "./FiguresTable"
import type { SetFilter } from "./useAnalytics"

// Billed is the main line (solid, filled); freight is a dashed guide line under it.
const SERIES: ChartSeries[] = [
  { name: "Billed", color: BILLED_COLOR },
  { name: "Freight", color: "#64748b" },
]

/** Short period buttons under the chart */
const SHORT: Record<PeriodKind, string> = { all: "ALL", week: "1W", month: "1M", year: "1Y", custom: "DATES" }

interface Props {
  lrs: Lr[]
  range: Range
  kind: PeriodKind
  label: string
  total: Totals
  setFilter: SetFilter
}

/** Billed and freight over the period, as a chart or a table. */
export function ChartCard({ lrs, range, kind, label, total, setFilter }: Props) {
  const [showTable, setShowTable] = useState(false)
  const points = series(lrs, range)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Billed and freight</CardTitle>
        <CardDescription>{label} · hover the line for profit and bookings</CardDescription>
        <CardAction>
          <Button variant="ghost" size="sm" aria-pressed={showTable} onClick={() => setShowTable((s) => !s)}>
            {showTable ? <BarChart3 /> : <Table2 />} {showTable ? "Chart" : "Table"}
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        {showTable ? (
          <FiguresTable points={points} total={total} />
        ) : (
          <AreaChart
            series={SERIES}
            format={money}
            ariaLabel={`Billed and freight, ${label}`}
            columns={points.map(({ title, t }) => ({
              title,
              values: [t.bill, t.freight],
              extra: [
                { name: "Profit", value: money(t.profit) },
                { name: t.count === 1 ? "Booking" : "Bookings", value: String(t.count) },
              ],
            }))}
            footer={
              <div className="flex gap-1" role="group" aria-label="Period">
                {PERIOD_KINDS.map((k) => (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={kind === k}
                    onClick={() => setFilter({ p: k })}
                    className={cn(
                      "rounded-md px-2 py-1 text-[11px] tracking-wide text-muted-foreground hover:text-foreground",
                      kind === k && "font-bold text-foreground",
                    )}
                  >
                    {SHORT[k]}
                  </button>
                ))}
              </div>
            }
          />
        )}
      </CardContent>
    </Card>
  )
}
