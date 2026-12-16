import { api } from "@/api"
import type { Db, MasterKind } from "@/domain/types"
import { putMaster } from "@/store/dataStore"

/** Add a party, owner, truck, driver or place. Returns its id. */
export async function addMaster<K extends MasterKind>(kind: K, item: Omit<Db[K][number], "id">) {
  const added = await api.addMaster(kind, item)
  putMaster(kind, added)
  return added.id
}
