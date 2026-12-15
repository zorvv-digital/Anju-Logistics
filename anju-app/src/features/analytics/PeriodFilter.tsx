import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { isBrowsable, rangeLabel, shiftAnchor, type Browsable, type PeriodKind } from "@/domain/analytics"
import { PERIOD_KINDS, type Period } from "@/domain/period"
import { today } from "@/lib/dates"
import type { SetFilter } from "./useAnalytics"

const KIND_LABEL: Record<PeriodKind, string> = { all: "All time", week: "Weekly", month: "Monthly", year: "Yearly", custom: "Dates" }

interface Props {
  period: Period
  label: string
  setFilter: SetFilter
}

/** One filter row above everything it scopes. */
export function PeriodFilter({ period, label, setFilter }: Props) {
  const { kind, jumpedFrom } = period
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Tabs value={kind} onValueChange={(v) => setFilter({ p: String(v) })}>
          <TabsList>
            {PERIOD_KINDS.map((k) => (
              <TabsTrigger key={k} value={k}>
                {KIND_LABEL[k]}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        {kind === "all" && (
          <p className="text-sm text-muted-foreground" aria-live="polite">
            Every booking · <span className="font-medium text-foreground">{label}</span>
          </p>
        )}
        {kind === "custom" && <DateInputs period={period} setFilter={setFilter} />}
        {isBrowsable(kind) && <Browse kind={kind} period={period} label={label} setFilter={setFilter} />}
      </div>
      {jumpedFrom && (
        <p className="-mt-3 text-sm text-muted-foreground">
          Nothing booked in {rangeLabel(kind, jumpedFrom)} yet — showing {label}, the latest {kind} with bookings.
        </p>
      )}
    </>
  )
}

function DateInputs({ period: { customFrom, customTo }, setFilter }: Omit<Props, "label">) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <label htmlFor="an-from" className="text-muted-foreground">From</label>
      <Input id="an-from" type="date" className="w-40" value={customFrom} max={customTo} onChange={(e) => e.target.value && setFilter({ from: e.target.value })} />
      <label htmlFor="an-to" className="text-muted-foreground">to</label>
      <Input id="an-to" type="date" className="w-40" value={customTo} min={customFrom} onChange={(e) => e.target.value && setFilter({ to: e.target.value })} />
    </div>
  )
}

function Browse({ kind, period: { anchor, range, canGoNext }, label, setFilter }: Props & { kind: Browsable }) {
  return (
    <div className="flex items-center gap-1">
      <Button variant="outline" size="icon-sm" aria-label={`Previous ${kind}`} onClick={() => setFilter({ a: shiftAnchor(kind, anchor, -1) })}>
        <ChevronLeft />
      </Button>
      <p className="min-w-40 text-center text-sm font-medium" aria-live="polite">{label}</p>
      <Button variant="outline" size="icon-sm" aria-label={`Next ${kind}`} disabled={!canGoNext} onClick={() => setFilter({ a: shiftAnchor(kind, anchor, 1) })}>
        <ChevronRight />
      </Button>
      {range.to < today() && (
        <Button variant="ghost" size="sm" onClick={() => setFilter({ a: today() })}>
          This {kind}
        </Button>
      )}
    </div>
  )
}
