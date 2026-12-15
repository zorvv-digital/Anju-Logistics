import { earliestDate, inRange, isBrowsable, latestDate, periodRange, shiftAnchor, type PeriodKind, type Range } from "./analytics"
import type { Lr } from "./types"

export const PERIOD_KINDS: PeriodKind[] = ["all", "week", "month", "year", "custom"]

export interface Period {
  kind: PeriodKind
  range: Range
  /** A day inside the week, month or year being shown */
  anchor: string
  /** The empty current period we skipped to show one with bookings, if we did */
  jumpedFrom: Range | null
  /** No browsing into periods that haven't started yet */
  canGoNext: boolean
  customFrom: string
  customTo: string
  /** Date of the latest booking, if there are any */
  latest: string | null
}

/** Work out which period to show from the page address: p = kind, a = anchor day, from / to = chosen dates. */
export function choosePeriod(params: URLSearchParams, lrs: Lr[], today: string): Period {
  const kind = PERIOD_KINDS.find((k) => k === params.get("p")) ?? "all"
  const latest = latestDate(lrs)
  const emptyNow = (k: "week" | "month" | "year") => inRange(lrs, periodRange(k, today)).length === 0

  // A week / month / year opens on the current one, or on the latest one that has bookings, so it never opens empty
  const picked = params.get("a")
  const anchor = picked ?? (latest && isBrowsable(kind) && emptyNow(kind) ? latest : today)

  const customBase = latest && emptyNow("month") ? latest : today
  const customFrom = params.get("from") ?? periodRange("month", customBase).from
  const customTo = params.get("to") ?? (customBase === today ? today : periodRange("month", customBase).to)

  const range: Range = isBrowsable(kind)
    ? periodRange(kind, anchor)
    : kind === "custom"
      ? customFrom <= customTo ? { from: customFrom, to: customTo } : { from: customTo, to: customFrom }
      : { from: earliestDate(lrs) ?? today, to: latest && latest > today ? latest : today }

  return {
    kind, range, anchor, customFrom, customTo, latest,
    jumpedFrom: !picked && isBrowsable(kind) && anchor !== today ? periodRange(kind, today) : null,
    canGoNext: isBrowsable(kind) && periodRange(kind, shiftAnchor(kind, anchor, 1)).from <= today,
  }
}
