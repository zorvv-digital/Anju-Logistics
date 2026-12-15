import { describe, expect, test } from "vitest"
import { makeLr } from "@/test/fixtures"
import {
  buckets, change, daysIn, earliestDate, grainFor, inRange, latestDate, periodRange, previousName, previousRange, rangeLabel, series,
  shiftAnchor, topParties,
} from "./analytics"

const range = (from: string, to: string) => ({ from, to })

describe("Figures can be shown for a period", () => {
  test("weeks run Monday to Sunday", () => {
    // 2026-11-22 is a Sunday, 2026-11-23 a Monday
    expect(periodRange("week", "2026-11-22")).toEqual(range("2026-11-16", "2026-11-22"))
    expect(periodRange("week", "2026-11-23")).toEqual(range("2026-11-23", "2026-11-29"))
  })
  test("months and years", () => {
    expect(periodRange("month", "2028-02-10")).toEqual(range("2028-02-01", "2028-02-29"))
    expect(periodRange("year", "2026-11-25")).toEqual(range("2026-01-01", "2026-12-31"))
  })
  test("Browsing", () => {
    expect(shiftAnchor("week", "2026-11-25", -1)).toBe("2026-11-18")
    expect(shiftAnchor("month", "2026-01-31", 1)).toBe("2026-02-01")
    expect(shiftAnchor("year", "2026-11-25", -1)).toBe("2025-01-01")
  })
  test("both end days count", () => {
    const lrs = ["2026-10-31", "2026-11-01", "2026-11-30", "2026-12-01", ""].map((date) => makeLr({ date }))
    expect(inRange(lrs, range("2026-11-01", "2026-11-30"))).toHaveLength(2)
  })
  test.each([
    ["month", "2026-11-01", "2026-11-30", "November 2026"],
    ["year", "2026-01-01", "2026-12-31", "2026"],
    ["week", "2026-11-16", "2026-11-22", "16 – 22 Nov 2026"],
    ["week", "2026-11-30", "2026-12-06", "30 Nov – 6 Dec 2026"],
    ["custom", "2026-09-01", "2026-10-15", "1 Sep – 15 Oct 2026"],
    ["custom", "2025-12-30", "2026-01-02", "30 Dec 2025 – 2 Jan 2026"],
    ["custom", "2026-09-01", "2026-09-01", "1 Sep 2026"],
  ] as const)("%s %s to %s reads %s", (kind, from, to, label) => expect(rangeLabel(kind, range(from, to))).toBe(label))
})

describe("Figures are compared with the period before", () => {
  test("Month on month", () => {
    expect(previousRange("month", periodRange("month", "2026-03-10"))).toEqual(range("2026-02-01", "2026-02-28"))
    expect(change(112000, 100000)).toBeCloseTo(0.12)
    expect(previousName("month", range("2026-11-01", "2026-11-30"))).toBe("last month")
  })
  test("Chosen dates", () => {
    const r = range("2026-11-01", "2026-11-30")
    expect(previousRange("custom", r)).toEqual(range("2026-10-02", "2026-10-31"))
    expect(previousName("custom", r)).toBe("previous 30 days")
    expect(previousName("custom", range("2026-11-01", "2026-11-01"))).toBe("previous 1 day")
  })
  test("Nothing to compare", () => {
    expect(change(5, 0)).toBeNull()
    expect(change(-50, -100)).toBe(0.5)
  })
})

describe("Billed and freight are charted", () => {
  test("by day up to 14 days, by week up to 93, then by month", () => {
    expect(grainFor(range("2026-11-01", "2026-11-14"))).toBe("day")
    expect(grainFor(range("2026-11-01", "2026-11-15"))).toBe("week")
    expect(grainFor(range("2026-01-01", "2026-04-03"))).toBe("week")
    expect(grainFor(range("2026-01-01", "2026-04-04"))).toBe("month")
  })
  test.each([["2026-11-16", "2026-11-22"], ["2026-10-30", "2026-11-25"], ["2026-03-15", "2027-02-10"]])("Chart matches totals: %s to %s", (from, to) => {
    const r = range(from, to)
    const parts = buckets(r)
    expect(parts[0].from).toBe(from)
    expect(parts.at(-1)!.to).toBe(to)
    expect(parts.reduce((n, b) => n + daysIn(b), 0)).toBe(daysIn(r))
    const lrs = [from, parts[1].from, to].map((date, i) => makeLr({ id: String(i), date }))
    const points = series(lrs, r)
    expect(points.reduce((n, p) => n + p.t.count, 0)).toBe(3)
    expect(points.reduce((n, p) => n + p.t.bill, 0)).toBe(270000)
  })
  test("point labels", () => {
    const names = (from: string, to: string) => buckets(range(from, to)).slice(0, 2).map((b) => [b.label, b.title])
    expect(names("2026-11-16", "2026-11-17")).toEqual([["Mon 16", "Mon, 16 Nov 2026"], ["Tue 17", "Tue, 17 Nov 2026"]])
    expect(names("2026-10-26", "2026-11-20")).toEqual([["26 Oct–1 Nov", "26 Oct – 1 Nov 2026"], ["2–8 Nov", "2 Nov – 8 Nov 2026"]])
    expect(names("2026-11-10", "2027-03-01")).toEqual([["Nov 26", "November 2026"], ["Dec 26", "December 2026"]])
  })
})

describe("Figures are split by party and company", () => {
  test("Top parties", () => {
    const lrs = [10, 60, 20, 50, 30, 40, 0].map((billAmount, i) => makeLr({ consigneeId: `c${i}`, billAmount }))
    const top = topParties([...lrs, makeLr({ consigneeId: "c0", billAmount: 100 })], (lr) => lr.consigneeId)
    expect(top).toEqual([{ name: "c0", billed: 110 }, { name: "c1", billed: 60 }, { name: "c3", billed: 50 }, { name: "c5", billed: 40 }, { name: "c4", billed: 30 }])
    expect(topParties([makeLr()], () => undefined)[0].name).toBe("Unknown party")
  })
})

test("first and latest booking dates ignore blanks", () => {
  const lrs = ["2026-10-02", "", "2026-09-01", "2026-11-03"].map((date) => makeLr({ date }))
  expect([earliestDate(lrs), latestDate(lrs)]).toEqual(["2026-09-01", "2026-11-03"])
  expect([earliestDate([]), latestDate([])]).toEqual([null, null])
})
