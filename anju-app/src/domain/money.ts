import type { Company, DeductionReason, Lr } from "./types"

const sum = (ps: { amount: number }[] = []) => ps.reduce((t, p) => t + p.amount, 0)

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

export function byCompany(lrs: Lr[], company: Company | "all") {
  return company === "all" ? lrs : lrs.filter((l) => l.company === company)
}

export function nextLrNo(lrs: Lr[], company: Company) {
  const nums = lrs.filter((l) => l.company === company).map((l) => l.lrNo)
  return nums.length ? Math.max(...nums) + 1 : company === "logistics" ? 1 : 3001
}

/**
 * Balance per truck owner across BOTH companies (client wants one amount per owner).
 * Freight, paid and deducted cover the same open trips, so freight − paid − deducted = due.
 */
export function ownerDues(lrs: Lr[], ownerOf: (truckId: string | null) => string | null) {
  const map = new Map<string, { lrs: Lr[]; freight: number; paid: number; deducted: number; due: number }>()
  for (const lr of lrs) {
    const ownerId = ownerOf(lr.truckId)
    const m = lrMoney(lr)
    if (!ownerId || m.toPayOwner <= 0) continue
    const row = map.get(ownerId) ?? { lrs: [], freight: 0, paid: 0, deducted: 0, due: 0 }
    row.lrs.push(lr)
    row.freight += m.freight
    row.paid += m.ownerPaid
    row.deducted += m.ownerDeducted
    row.due += m.toPayOwner
    map.set(ownerId, row)
  }
  return map
}

export const oldestFirst = (lrs: Lr[]) => [...lrs].sort((a, b) => a.date.localeCompare(b.date) || a.lrNo - b.lrNo)

/**
 * Split an amount across slots in order: each is filled up to its cap before the next gets anything.
 * Used to spread an owner payment over trips oldest first, so a part payment leaves the newest open.
 */
export function fillInOrder(caps: number[], amount: number) {
  let left = amount
  return caps.map((cap) => {
    const take = Math.max(0, Math.min(cap, left))
    left = Math.round((left - take) * 100) / 100
    return take
  })
}

/** Split one owner payment across trips, oldest first (only trips with something due). */
export function allocateOwnerPayment(lrs: Lr[], amount: number) {
  const open = oldestFirst(lrs).map((lr) => ({ lr, due: lrMoney(lr).toPayOwner })).filter((x) => x.due > 0)
  const takes = fillInOrder(open.map((x) => x.due), amount)
  return open.map((x, i) => ({ ...x, amount: takes[i] })).filter((x) => x.amount > 0)
}

/** One trip's line when settling an owner: what is paid now, and an optional deduction. */
export interface SettleLine {
  lrId: string
  pay: number
  deduction?: { amount: number; reason: DeductionReason; note: string | null }
}

export const paymentState = (m: LrMoney) => (m.bill === 0 ? "none" : m.toCollect === 0 ? "paid" : m.received > 0 ? "partial" : "unpaid")
