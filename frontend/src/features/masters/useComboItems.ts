import { useMemo } from "react"
import { splitRecent } from "@/domain/recent"
import type { MasterKind } from "@/domain/types"
import { useData } from "@/store/dataStore"
import { useSession } from "@/store/sessionStore"

const NONE: string[] = []

/** The items for one dropdown: recently used first, then the rest. */
export function useComboItems(kind: MasterKind) {
  const items = useData((s) => s[kind])
  const lrs = useData((s) => s.lrs)
  const picked = useSession((s) => s.recent[kind]) ?? NONE
  return useMemo(() => ({ items, ...splitRecent(kind, items, picked, lrs) }), [kind, items, picked, lrs])
}
