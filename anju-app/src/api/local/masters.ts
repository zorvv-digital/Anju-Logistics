import type { Db, MasterKind } from "@/domain/types"
import type { NewMaster } from "../contract"
import { update } from "./localDb"
import { uid } from "./uid"

export async function addMaster<K extends MasterKind>(kind: K, item: NewMaster<K>) {
  const added = { ...item, id: uid(kind[0]) } as Db[K][number]
  update((s) => ({ [kind]: [...s[kind], added] }))
  return added
}
