import type { Lookups } from "./lookups"
import { lrMoney } from "./money"
import type { Lr, Owner, Truck } from "./types"

/** What one truck owner is owed, over their unpaid trips. */
export interface OwnerDue {
  owner: Owner | null
  lrs: Lr[]
  freight: number
  paid: number
  deducted: number
  due: number
}

/**
 * Balance per truck owner across BOTH companies (client wants one amount per owner), largest first.
 * Freight, paid and deducted cover the same open trips, so freight − paid − deducted = due.
 */
export function ownerDues(lrs: Lr[], look: Pick<Lookups, "owner" | "ownerOfTruck">): OwnerDue[] {
  const byOwner = new Map<string, OwnerDue>()
  for (const lr of lrs) {
    const ownerId = look.ownerOfTruck(lr.truckId)
    const m = lrMoney(lr)
    if (!ownerId || m.toPayOwner <= 0) continue
    const row = byOwner.get(ownerId) ?? { owner: look.owner(ownerId), lrs: [], freight: 0, paid: 0, deducted: 0, due: 0 }
    row.lrs.push(lr)
    row.freight += m.freight
    row.paid += m.ownerPaid
    row.deducted += m.ownerDeducted
    row.due += m.toPayOwner
    byOwner.set(ownerId, row)
  }
  return [...byOwner.values()].sort((a, b) => b.due - a.due)
}

/** Every truck an owner has on file. */
export const trucksOf = (trucks: Truck[], owner: Owner | null) => trucks.filter((t) => t.ownerId && t.ownerId === owner?.id)

/** "KL 49-H 9086" → "kl49h9086", so truck numbers match however they're typed */
export const squash = (s: string) => s.toLowerCase().replace(/[\s\-./]/g, "")

/** Search by part of the owner's name, or of any truck they own. */
export function findOwners(dues: OwnerDue[], trucks: Truck[], search: string) {
  const needle = search.trim().toLowerCase()
  if (!needle) return dues
  return dues.filter(
    ({ owner }) =>
      (owner?.name ?? "").toLowerCase().includes(needle) || trucksOf(trucks, owner).some((t) => squash(t.number).includes(squash(needle))),
  )
}
