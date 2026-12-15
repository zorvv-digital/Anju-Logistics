import { create } from "zustand"
import type { Db, Lr, MasterKind } from "@/domain/types"

/** A copy of the saved data for the screens to show. Only services change it, with what the API sent back. */
export const useData = create<Db>()(() => ({ parties: [], owners: [], trucks: [], drivers: [], places: [], lrs: [] }))

/** Swap in changed bookings; new ones go to the front. */
export function putLrs(changed: Lr[]) {
  useData.setState(({ lrs }) => {
    const byId = new Map(changed.map((l) => [l.id, l]))
    const known = new Set(lrs.map((l) => l.id))
    return { lrs: [...changed.filter((l) => !known.has(l.id)), ...lrs.map((l) => byId.get(l.id) ?? l)] }
  })
}

/** Swap in a changed party, truck, …; a new one goes to the end. */
export function putMaster<K extends MasterKind>(kind: K, item: Db[K][number]) {
  useData.setState((s) => {
    const items = s[kind] as Db[K][number][]
    return { [kind]: items.some((i) => i.id === item.id) ? items.map((i) => (i.id === item.id ? item : i)) : [...items, item] }
  })
}
