import { useMemo } from "react"
import { byCompany } from "@/domain/bookings"
import { makeLookups } from "@/domain/lookups"
import { useData } from "./dataStore"
import { useSession } from "./sessionStore"

/** Lookups by id, rebuilt only when the master lists change. */
export function useLookups() {
  const parties = useData((s) => s.parties)
  const trucks = useData((s) => s.trucks)
  const owners = useData((s) => s.owners)
  const drivers = useData((s) => s.drivers)
  return useMemo(() => makeLookups({ parties, trucks, owners, drivers }), [parties, trucks, owners, drivers])
}

/** LRs filtered by the company switch in the header. */
export function useCompanyLrs() {
  const lrs = useData((s) => s.lrs)
  const company = useSession((s) => s.company)
  return useMemo(() => byCompany(lrs, company), [lrs, company])
}

export const useLr = (id: string | undefined) => useData((s) => (id ? s.lrs.find((l) => l.id === id) ?? null : null))

export const useIsOwner = () => useSession((s) => s.role === "owner")
