import { describe, expect, test } from "vitest"
import { makeLr, payment } from "@/test/fixtures"
import { byCompany, fillInOrder, lrMoney, nextLrNo, oldestFirst, ownerDues, paymentState, totals } from "./money"

const deduction = (amount: number) => ({ id: "d", date: "2026-09-18", amount, reason: "commission" as const, note: null })

describe("Balance to collect from the billing party", () => {
  test("Part paid", () => {
    expect(lrMoney(makeLr({ discount: 900, receipts: [payment("r", 50000)] })).toCollect).toBe(39100)
  })
  test("never below zero", () => {
    expect(lrMoney(makeLr({ receipts: [payment("r", 95000)] })).toCollect).toBe(0)
  })
})

describe("Balance to pay the truck owner", () => {
  test("Payment and deduction", () => {
    const m = lrMoney(makeLr({ ownerPayments: [payment("p", 50000)], ownerDeductions: [deduction(5000)] }))
    expect(m).toMatchObject({ ownerPaid: 50000, ownerDeducted: 5000, toPayOwner: 30000 })
  })
  test("never below zero", () => {
    expect(lrMoney(makeLr({ ownerPayments: [payment("p", 90000)] })).toPayOwner).toBe(0)
  })
})

describe("Profit on a trip", () => {
  test("bill less discount less freight", () => {
    expect(lrMoney(makeLr({ discount: 1000 })).profit).toBe(4000)
  })
  test("Deduction adds to profit", () => {
    expect(lrMoney(makeLr({ ownerDeductions: [deduction(5000)] })).profit).toBe(10000)
  })
})

describe("To-pay trips settle outside the company", () => {
  test("Nothing due", () => {
    const m = lrMoney(makeLr({ payMode: "topay", ownerDeductions: [deduction(5000)] }))
    expect(m).toMatchObject({ toCollect: 0, toPayOwner: 0, ownerDeducted: 0, received: 90000, ownerPaid: 85000, profit: 5000 })
  })
})

describe("Totals cover the chosen bookings", () => {
  const lrs = [makeLr({ status: "in_transit", ownerPayments: [payment("p", 83000)] }), makeLr({ id: "y", company: "roadways", billAmount: 10000 })]
  test("adds up every figure", () => {
    expect(totals(lrs)).toEqual({
      bill: 100000, received: 0, toCollect: 100000, freight: 170000, ownerPaid: 83000, ownerDeducted: 0, toPayOwner: 87000,
      profit: -70000, count: 2, onRoad: 1,
    })
  })
  test("no bookings", () => expect(totals([])).toMatchObject({ count: 0, bill: 0, profit: 0 }))
  test("one company or all", () => {
    expect(byCompany(lrs, "roadways").map((l) => l.id)).toEqual(["y"])
    expect(byCompany(lrs, "all")).toHaveLength(2)
  })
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

describe("One balance per truck owner", () => {
  const paid = { ownerPayments: [payment("p", 83000)] }
  test("Trips in both companies", () => {
    const dues = ownerDues([makeLr(paid), makeLr({ ...paid, id: "y", company: "roadways" })], () => "o1")
    expect([...dues.keys()]).toEqual(["o1"])
    expect(dues.get("o1")).toMatchObject({ due: 4000, freight: 170000, paid: 166000 })
  })
  test("Figures add up", () => {
    const settled = makeLr({ id: "done", ownerPayments: [payment("p", 85000)] })
    const d = ownerDues([makeLr({ ownerPayments: [payment("p", 50000)], ownerDeductions: [deduction(1000)] }), settled], () => "o1").get("o1")!
    expect(d.lrs.map((l) => l.id)).toEqual(["lr-x"])
    expect(d.freight - d.paid - d.deducted).toBe(d.due)
    expect(d.due).toBe(34000)
  })
  test("trips whose truck has no owner are left out", () => {
    expect(ownerDues([makeLr()], () => null).size).toBe(0)
  })
})

describe("A total is spread over trips oldest first", () => {
  test("Part payment", () => {
    expect(fillInOrder([85000, 85000], 100000)).toEqual([85000, 15000])
    expect(oldestFirst([makeLr({ id: "new", date: "2026-09-20" }), makeLr({ id: "b", lrNo: 2, date: "2026-09-01" }), makeLr({ id: "a", date: "2026-09-01" })]).map((l) => l.id)).toEqual(["a", "b", "new"])
  })
  test("never more than each trip can take", () => {
    expect(fillInOrder([100, 50, 80], 120)).toEqual([100, 20, 0])
    expect(fillInOrder([100, 50], 500)).toEqual([100, 50])
    expect(fillInOrder([0.1, 0.2], 0.3)).toEqual([0.1, 0.2])
  })
})

test("payment state for the badge", () => {
  const state = (over: Parameters<typeof makeLr>[0]) => paymentState(lrMoney(makeLr(over)))
  expect(state({ billAmount: 0 })).toBe("none")
  expect(state({ receipts: [payment("r", 90000)] })).toBe("paid")
  expect(state({ receipts: [payment("r", 1)] })).toBe("partial")
  expect(state({})).toBe("unpaid")
})
