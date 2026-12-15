import { describe, expect, test } from "vitest"
import { makeDb, makeLr, payment } from "@/test/fixtures"
import { makeLookups } from "./lookups"
import { ownerDues } from "./ownerDues"

const deduction = (amount: number) => ({ id: "d", date: "2026-09-18", amount, reason: "commission" as const, note: null })
const look = makeLookups(makeDb())

describe("One balance per truck owner", () => {
  const paid = { ownerPayments: [payment("p", 83000)] }
  test("Trips in both companies", () => {
    const dues = ownerDues([makeLr(paid), makeLr({ ...paid, id: "y", company: "roadways" })], look)
    expect(dues.map((d) => d.owner?.id)).toEqual(["o1"])
    expect(dues[0]).toMatchObject({ due: 4000, freight: 170000, paid: 166000 })
  })
  test("Figures add up", () => {
    const settled = makeLr({ id: "done", ownerPayments: [payment("p", 85000)] })
    const d = ownerDues([makeLr({ ownerPayments: [payment("p", 50000)], ownerDeductions: [deduction(1000)] }), settled], look)[0]
    expect(d.lrs.map((l) => l.id)).toEqual(["lr-x"])
    expect(d.freight - d.paid - d.deducted).toBe(d.due)
    expect(d.due).toBe(34000)
  })
  test("trips whose truck has no owner are left out", () => {
    expect(ownerDues([makeLr({ truckId: null })], look)).toEqual([])
  })
})
