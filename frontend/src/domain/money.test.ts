import { describe, expect, test } from "vitest"
import { makeLr, payment } from "@/test/fixtures"
import { lrMoney, paymentState, totals } from "./money"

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
})

test("payment state for the badge", () => {
  const state = (over: Parameters<typeof makeLr>[0]) => paymentState(lrMoney(makeLr(over)))
  expect(state({ billAmount: 0 })).toBe("none")
  expect(state({ receipts: [payment("r", 90000)] })).toBe("paid")
  expect(state({ receipts: [payment("r", 1)] })).toBe("partial")
  expect(state({})).toBe("unpaid")
})
