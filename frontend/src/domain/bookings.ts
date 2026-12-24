import type { Lookups } from "./lookups"
import { lrMoney } from "./money"
import type { BillTo, Company, Lr, LrStatus } from "./types"

export function byCompany(lrs: Lr[], company: Company | "all") {
  return company === "all" ? lrs : lrs.filter((l) => l.company === company)
}

const FIRST_LR_NO: Record<Company, number> = { logistics: 1, roadways: 3001, gujarat: 101 }

/** Each company numbers its LRs separately. */
export function nextLrNo(lrs: Lr[], company: Company) {
  const nums = byCompany(lrs, company).map((l) => l.lrNo)
  return nums.length ? Math.max(...nums) + 1 : FIRST_LR_NO[company]
}

export const oldestFirst = (lrs: Lr[]) => [...lrs].sort((a, b) => a.date.localeCompare(b.date) || a.lrNo - b.lrNo)
export const newestFirst = (lrs: Lr[]) => [...lrs].sort((a, b) => b.date.localeCompare(a.date) || b.lrNo - a.lrNo)

/** Which party the bill goes to. */
export const billingPartyId = (d: {
  billTo: BillTo
  billToPartyId?: string | null
  consignorId: string | null
  consigneeId: string | null
}) => (d.billTo === "other" ? d.billToPartyId ?? null : d.billTo === "consignee" ? d.consigneeId : d.consignorId)

export const STATUS_ORDER: LrStatus[] = ["booked", "in_transit", "delivered"]

/** Move a booking to a status and note the date. Going back keeps the loading date but clears the delivery date. */
export const withStatus = (lr: Lr, status: LrStatus, day: string): Lr => ({
  ...lr,
  status,
  loadedOn: status !== "booked" ? (lr.loadedOn ?? day) : lr.loadedOn,
  deliveredOn: status === "delivered" ? day : null,
})

export type BookingFilter = "all" | "due" | "road" | "delivered"

const passes: Record<BookingFilter, (lr: Lr) => boolean> = {
  all: () => true,
  due: (lr) => lrMoney(lr).toCollect > 0,
  road: (lr) => lr.status === "in_transit",
  delivered: (lr) => lr.status === "delivered",
}

/** Bookings matching a search and a filter, newest first. */
export function findBookings(lrs: Lr[], search: string, filter: BookingFilter, look: Lookups) {
  const needle = search.trim().toLowerCase()
  const matches = (lr: Lr) =>
    [lr.lrNo, lr.from, lr.to, lr.material, look.party(lr.consignorId)?.name, look.party(lr.consigneeId)?.name, look.truck(lr.truckId)?.number]
      .join(" ")
      .toLowerCase()
      .includes(needle)
  return newestFirst(lrs.filter((lr) => (passes[filter] ?? passes.all)(lr) && (!needle || matches(lr))))
}

/** Bookings with money left to collect, oldest first. */
export const unpaidBills = (lrs: Lr[]) => lrs.filter(passes.due).sort((a, b) => a.date.localeCompare(b.date))
