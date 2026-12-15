import { describe, expect, test } from "vitest"
import { makeLr } from "@/test/fixtures"
import { byCompany, nextLrNo, oldestFirst } from "./bookings"

test("one company or all", () => {
  const lrs = [makeLr(), makeLr({ id: "y", company: "roadways" })]
  expect(byCompany(lrs, "roadways").map((l) => l.id)).toEqual(["y"])
  expect(byCompany(lrs, "all")).toHaveLength(2)
})

describe("LR numbers run separately per company", () => {
  test("Company already has bookings", () => {
    expect(nextLrNo([makeLr({ lrNo: 889 }), makeLr({ lrNo: 700 }), makeLr({ company: "roadways", lrNo: 4000 })], "logistics")).toBe(890)
  })
  test("Company has no bookings", () => {
    expect(nextLrNo([], "logistics")).toBe(1)
    expect(nextLrNo([], "roadways")).toBe(3001)
  })
})

test("oldest first, then by LR number", () => {
  expect(oldestFirst([makeLr({ id: "new", date: "2026-09-20" }), makeLr({ id: "b", lrNo: 2, date: "2026-09-01" }), makeLr({ id: "a", date: "2026-09-01" })]).map((l) => l.id)).toEqual(["a", "b", "new"])
})
