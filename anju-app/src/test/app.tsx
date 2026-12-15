import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import App from "@/app/App"
import type { Company, Db, Role } from "@/domain/types"
import { useStore } from "@/store/useStore"
import { makeDb } from "./fixtures"

/** Where and how the app keeps its data. Must stay the same so nobody loses their bookings. */
export const STORAGE_KEY = "anju-demo"

export interface SavedState extends Db {
  role: Role | null
  userName: string | null
  company: Company | "all"
  recent: Record<string, string[]>
}

/** What is in browser storage right now. */
export const saved = (): SavedState => JSON.parse(localStorage.getItem(STORAGE_KEY)!).state
export const savedLr = (id: string) => saved().lrs.find((l) => l.id === id)!

export const putSaved = (state: Partial<SavedState>, version = 4) => localStorage.setItem(STORAGE_KEY, JSON.stringify({ state, version }))

/** Load the app's data the way a fresh page load would. */
export async function loadData() {
  const entry = localStorage.getItem(STORAGE_KEY)
  useStore.setState(useStore.getInitialState(), true) // this writes to storage, so put the entry back after
  if (entry) localStorage.setItem(STORAGE_KEY, entry)
  else localStorage.removeItem(STORAGE_KEY)
  await useStore.persist.rehydrate()
}

interface Options {
  role?: Role | null
  company?: Company | "all"
  db?: Db
}

/** Open the app at a page, logged in as the owner unless told otherwise. */
export async function openApp(path: string, { role = "owner", company = "all", db = makeDb() }: Options = {}) {
  putSaved({ ...db, role, userName: role === "owner" ? "Owner" : role ? "Accountant" : null, company, recent: {} })
  return reopenApp(path)
}

/** Open the app with whatever is already in storage. */
export async function reopenApp(path: string) {
  await loadData()
  window.history.replaceState(null, "", path)
  const user = userEvent.setup()
  const view = render(<App />)
  return { user, ...view }
}

/** Pick from one of our searchable dropdowns. */
export async function pick(user: ReturnType<typeof userEvent.setup>, label: string, option: string) {
  await user.click(screen.getByLabelText(label))
  await user.click(await screen.findByRole("option", { name: option }))
}

/** The card on the page with this title. */
export const card = (title: string) => screen.getByText(title).closest<HTMLElement>("[data-slot=card]")!
