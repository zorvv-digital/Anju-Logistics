import { useSearchParams } from "react-router-dom"
import { inRange, previousName, previousRange, rangeLabel } from "@/domain/analytics"
import { totals } from "@/domain/money"
import { choosePeriod } from "@/domain/period"
import { today } from "@/lib/dates"
import { useCompanyLrs } from "@/store/selectors"

export type SetFilter = (next: Record<string, string>) => void

/**
 * The chosen period with its bookings and figures. The choice lives in the page address, so a view can
 * be bookmarked or shared. A few hundred LRs at most, so it is cheap enough to work out on every render.
 */
export function useAnalytics() {
  const all = useCompanyLrs()
  const [params, setParams] = useSearchParams()
  const setFilter: SetFilter = (next) => setParams({ ...Object.fromEntries(params), ...next }, { replace: true })

  const period = choosePeriod(params, all, today())
  const { kind, range } = period
  const lrs = inRange(all, range)
  return {
    period,
    setFilter,
    lrs,
    label: rangeLabel(kind, range),
    now: totals(lrs),
    before: totals(inRange(all, previousRange(kind, range))),
    /** "last month", for comparisons. null for all time, which has nothing before it. */
    beforeName: kind === "all" ? null : previousName(kind, range),
  }
}
