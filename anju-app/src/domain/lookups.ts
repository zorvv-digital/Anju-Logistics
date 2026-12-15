import type { Db } from "./types"

const index = <T extends { id: string }>(items: T[]) => {
  const byId = new Map(items.map((x) => [x.id, x]))
  return (id: string | null) => (id ? byId.get(id) ?? null : null)
}

/** Find parties, trucks, owners and drivers by id. */
export function makeLookups({ parties, trucks, owners, drivers }: Pick<Db, "parties" | "trucks" | "owners" | "drivers">) {
  const truck = index(trucks)
  return {
    party: index(parties),
    truck,
    owner: index(owners),
    driver: index(drivers),
    ownerOfTruck: (truckId: string | null) => truck(truckId)?.ownerId ?? null,
  }
}

export type Lookups = ReturnType<typeof makeLookups>
