import type { Db, Session } from "@/domain/types"
import seed from "./seed.json"
import { upgrade, VERSION } from "./upgrade"

export type SavedState = Db & Session

/** Renaming this key or changing the saved shape without an upgrade step would lose people's bookings. */
const KEY = "anju-demo"
const seedDb = seed as unknown as Db
const FIRST_VISIT: SavedState = { ...seedDb, role: null, userName: null, company: "all", recent: {} }

const write = (state: SavedState) => localStorage.setItem(KEY, JSON.stringify({ state, version: VERSION }))

export function read(): SavedState {
  const raw = localStorage.getItem(KEY)
  if (!raw) return FIRST_VISIT
  const entry = JSON.parse(raw) as { state: SavedState; version: number }
  if (entry.version === VERSION) return { ...FIRST_VISIT, ...entry.state }
  const upgraded = { ...FIRST_VISIT, ...upgrade(entry.state, entry.version, seedDb) }
  write(upgraded)
  return upgraded
}

/** Change saved data in one go: nothing is written if `change` throws. */
export function update(change: (state: SavedState) => Partial<SavedState>) {
  const state = read()
  write({ ...state, ...change(state) })
}

const onlyData = ({ parties, owners, trucks, drivers, places, lrs }: SavedState): Db => ({ parties, owners, trucks, drivers, places, lrs })
const onlySession = ({ role, userName, company, recent }: SavedState): Session => ({ role, userName, company, recent })

export async function load() {
  const state = read()
  return { data: onlyData(state), session: onlySession(state) }
}

export async function resetDemo() {
  update(() => ({ ...seedDb, recent: {} }))
  return onlyData(read())
}
