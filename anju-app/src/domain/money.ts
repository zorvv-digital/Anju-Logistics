import type { Lr } from "./types"

export const sum = (ps: { amount: number }[] = []) => ps.reduce((t, p) => t + p.amount, 0)

export interface LrMoney {
  bill: number
  received: number
  toCollect: number
  freight: number
  ownerPaid: number
  /** Taken off the owner's freight (commission, damages, …) */
  ownerDeducted: number
  toPayOwner: number
  profit: number
}

/**
 * Money for one LR.
 * "To pay": the receiver pays the driver directly, so nothing is collected or paid by Anju.
 * Owner deductions lower what Anju owes the owner, so they also add to the profit.
 */
export function lrMoney(lr: Lr): LrMoney {
  const topay = lr.payMode === "topay"
  const received = topay ? lr.billAmount : sum(lr.receipts)
  const ownerPaid = topay ? lr.freight : sum(lr.ownerPayments)
  const ownerDeducted = topay ? 0 : sum(lr.ownerDeductions)
  return {
    bill: lr.billAmount,
    received,
    toCollect: Math.max(0, lr.billAmount - received - lr.discount),
    freight: lr.freight,
    ownerPaid,
    ownerDeducted,
    toPayOwner: Math.max(0, lr.freight - ownerPaid - ownerDeducted),
    profit: lr.billAmount - lr.discount - lr.freight + ownerDeducted,
  }
}

export interface Totals extends LrMoney {
  count: number
  onRoad: number
}

export function totals(lrs: Lr[]): Totals {
  const t: Totals = { bill: 0, received: 0, toCollect: 0, freight: 0, ownerPaid: 0, ownerDeducted: 0, toPayOwner: 0, profit: 0, count: 0, onRoad: 0 }
  for (const lr of lrs) {
    const m = lrMoney(lr)
    for (const k of Object.keys(m) as (keyof LrMoney)[]) t[k] += m[k]
    t.count++
    if (lr.status === "in_transit") t.onRoad++
  }
  return t
}

export const paymentState = (m: LrMoney) => (m.bill === 0 ? "none" : m.toCollect === 0 ? "paid" : m.received > 0 ? "partial" : "unpaid")

/** Profit as a share of the bill, e.g. 0.12. 0 when nothing was billed. */
export const profitMargin = (m: LrMoney) => (m.bill ? m.profit / m.bill : 0)
