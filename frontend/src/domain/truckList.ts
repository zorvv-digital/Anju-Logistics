import type { Lookups } from "./lookups"
import { squash } from "./ownerDues"
import type { Company, Driver, LocationPing, Lr, Owner, Truck } from "./types"

/**
 * Where a truck is with Anju right now (docs/product/features/trucks.md, "Truck list filters"):
 * on the road, LRs put on it but not left yet (more can still go on), or no LR at all.
 */
export type TruckState = "in_transit" | "loading" | "free"
export type TruckFilter = TruckState | "all"

export const TRUCK_FILTERS: TruckFilter[] = ["all", "in_transit", "loading", "free"]

export const TRUCK_FILTER_LABEL: Record<TruckFilter, string> = {
  all: "All trucks",
  in_transit: "In transit",
  loading: "Loading",
  free: "No LR",
}

export const TRUCK_STATE_HINT: Record<TruckState, string> = {
  in_transit: "On the road",
  loading: "LRs assigned, not left yet",
  free: "Not working with us now",
}

export interface TruckRow {
  truck: Truck
  owner: Owner | null
  state: TruckState
  /** LRs on it now (booked or on the road) */
  current: Lr[]
  /** Every LR it has carried for us, newest first */
  history: Lr[]
  /** Who drove it last */
  driver: Driver | null
  /** Everyone who drove it for us, most recent first, with how many LRs each */
  drivers: { driver: Driver; lrs: number }[]
  /** Companies it carried for, and every kind of goods, as typed */
  companies: Company[]
  goods: string[]
  /** Date of its first LR with us */
  firstDate: string | null
  /** The newest location marked on the LRs on it now */
  lastSeen: LocationPing | null
}

const unique = <T>(xs: T[]) => [...new Set(xs)]
const newestFirst = (a: Lr, b: Lr) => b.date.localeCompare(a.date) || b.lrNo - a.lrNo

/** One row per truck on file, across both companies, busiest first and then by number. */
export function truckRows(trucks: Truck[], lrs: Lr[], look: Pick<Lookups, "owner" | "driver">): TruckRow[] {
  const byTruck = new Map<string, Lr[]>()
  for (const lr of lrs) if (lr.truckId) byTruck.set(lr.truckId, [...(byTruck.get(lr.truckId) ?? []), lr])
  const order: Record<TruckState, number> = { in_transit: 0, loading: 1, free: 2 }
  return trucks
    .map((truck) => {
      const history = (byTruck.get(truck.id) ?? []).sort(newestFirst)
      const current = history.filter((l) => l.status !== "delivered")
      const state: TruckState = current.some((l) => l.status === "in_transit") ? "in_transit" : current.length ? "loading" : "free"
      const driverLrs = new Map<string, number>()
      for (const l of history) if (l.driverId) driverLrs.set(l.driverId, (driverLrs.get(l.driverId) ?? 0) + 1)
      const drivers = [...driverLrs].flatMap(([id, n]) => {
        const driver = look.driver(id)
        return driver ? [{ driver, lrs: n }] : []
      })
      const pings = current.flatMap((l) => l.locations).sort((a, b) => b.at.localeCompare(a.at))
      return {
        truck,
        owner: look.owner(truck.ownerId),
        state,
        current,
        history,
        driver: drivers[0]?.driver ?? null,
        drivers,
        companies: unique(history.map((l) => l.company)),
        goods: unique(history.map((l) => l.material.trim()).filter(Boolean)),
        firstDate: history.at(-1)?.date ?? null,
        lastSeen: pings[0] ?? null,
      }
    })
    .sort((a, b) => order[a.state] - order[b.state] || a.truck.number.localeCompare(b.truck.number))
}

/** How many trucks each filter shows. */
export function truckCounts(rows: TruckRow[]): Record<TruckFilter, number> {
  const counts = { all: rows.length, in_transit: 0, loading: 0, free: 0 }
  for (const r of rows) counts[r.state]++
  return counts
}

/** Filter by state, and search by truck number (however it is typed), owner or driver. */
export function findTrucks(rows: TruckRow[], filter: TruckFilter, search: string) {
  const needle = search.trim().toLowerCase()
  return rows.filter(
    (r) =>
      (filter === "all" || r.state === filter) &&
      (!needle ||
        squash(r.truck.number).includes(squash(needle)) ||
        (r.owner?.name ?? "").toLowerCase().includes(needle) ||
        (r.driver?.name ?? "").toLowerCase().includes(needle)),
  )
}
