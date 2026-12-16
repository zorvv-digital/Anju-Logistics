import { newestFirst } from "./bookings"
import type { Db, Lr, MasterKind } from "./types"

const RECENT_MAX = 5

/** Ids used on the latest bookings. Fills "Recently used" before anything has been picked by hand. */
function usedOnLatestLrs(kind: MasterKind, lrs: Lr[], placeId: (name: string | null) => string | undefined): string[] {
  return newestFirst(lrs)
    .flatMap((lr) => {
      if (kind === "parties") return [lr.consignorId, lr.consigneeId, lr.billToPartyId]
      if (kind === "trucks") return [lr.truckId]
      if (kind === "drivers") return [lr.driverId]
      if (kind === "places") return [placeId(lr.from), placeId(lr.to)]
      return []
    })
    .filter((id): id is string => !!id)
}

/** Split a dropdown's items into the few used most recently and the rest. */
export function splitRecent<K extends MasterKind>(kind: K, items: Db[K], picked: string[], lrs: Lr[]) {
  type Item = Db[K][number]
  const all = items as Item[]
  // Only worth a separate section when there's a longer list below it
  if (all.length <= RECENT_MAX) return { recent: [] as Item[], others: all }
  const byId = new Map(all.map((i) => [i.id, i]))
  // Imported LRs can have a blank place
  const placeId = (name: string | null) =>
    name ? (all as { id: string; name?: string }[]).find((i) => i.name?.toLowerCase() === name.toLowerCase())?.id : undefined
  const ids = new Set([...picked, ...usedOnLatestLrs(kind, lrs, placeId)].filter((id) => byId.has(id)))
  const recent = [...ids].slice(0, RECENT_MAX).map((id) => byId.get(id)!)
  return { recent, others: all.filter((i) => !recent.includes(i)) }
}
