import { describe, expect, test } from "vitest"
import { makeLr } from "@/test/fixtures"
import { choosePeriod } from "./period"

const TODAY = "2026-11-25"
const lrs = (...dates: string[]) => dates.map((date) => makeLr({ date }))
const choose = (query: string, dates: string[] = ["2026-11-10", "2026-10-10"]) => choosePeriod(new URLSearchParams(query), lrs(...dates), TODAY)

test("all time is the default, from the first booking to today or a later booking", () => {
  for (const q of ["", "p=nonsense"]) expect(choose(q)).toMatchObject({ kind: "all", range: { from: "2026-10-10", to: TODAY } })
  expect(choose("", ["2026-12-24"]).range.to).toBe("2026-12-24")
  expect(choose("", []).range).toEqual({ from: TODAY, to: TODAY })
})

describe("week, month and year", () => {
  test("open on the current one", () => {
    expect(choose("p=month")).toMatchObject({ anchor: TODAY, jumpedFrom: null, range: { from: "2026-11-01", to: "2026-11-30" }, canGoNext: false })
  })
  test("jump to the latest one with bookings when the current one is empty", () => {
    expect(choose("p=month", ["2026-09-10"])).toMatchObject({ anchor: "2026-09-10", range: { from: "2026-09-01", to: "2026-09-30" }, jumpedFrom: { from: "2026-11-01", to: "2026-11-30" }, canGoNext: true })
  })
  test("never jump away from one that was picked", () => {
    expect(choose("p=month&a=2026-08-05", ["2026-09-10"])).toMatchObject({ range: { from: "2026-08-01", to: "2026-08-31" }, jumpedFrom: null })
  })
})

describe("chosen dates", () => {
  test("start as this month so far", () => {
    expect(choose("p=custom")).toMatchObject({ customFrom: "2026-11-01", customTo: TODAY })
  })
  test("or the latest month with bookings", () => {
    expect(choose("p=custom", ["2026-09-10"])).toMatchObject({ customFrom: "2026-09-01", customTo: "2026-09-30" })
  })
  test("work the wrong way round, and stay as typed in the boxes", () => {
    expect(choose("p=custom&from=2026-10-31&to=2026-10-01")).toMatchObject({ customFrom: "2026-10-31", customTo: "2026-10-01", range: { from: "2026-10-01", to: "2026-10-31" } })
  })
})
