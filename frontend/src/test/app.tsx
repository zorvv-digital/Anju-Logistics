import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { VERSION } from "@/api/local/upgrade"
import App from "@/app/App"
import { preloadPages } from "@/app/pages"
import type { Company, Db, Role } from "@/domain/types"
import { useData } from "@/store/dataStore"
import { useSession } from "@/store/sessionStore"
import { makeDb } from "./fixtures"

// Load the pages before the clock of the first test starts, so a busy computer does not fail it
await preloadPages()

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

export const putSaved = (state: Partial<SavedState>, version = VERSION) => localStorage.setItem(STORAGE_KEY, JSON.stringify({ state, version }))

/** Forget what is in memory, the way closing the page would. Storage stays. */
function closePage() {
  useData.setState(useData.getInitialState(), true)
  useSession.setState(useSession.getInitialState(), true)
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
  closePage()
  window.history.replaceState(null, "", path)
  const user = userEvent.setup()
  const view = render(<App />)
  await waitFor(() => { if (view.container.querySelector("[aria-busy=true]")) throw new Error("Still loading") })
  return { user, ...view }
}

/** Pick from one of our searchable dropdowns. */
export async function pick(user: ReturnType<typeof userEvent.setup>, label: string, option: string) {
  await user.click(await screen.findByLabelText(label))
  await user.click(await screen.findByRole("option", { name: option }))
}

/** The card on the page with this title. */
export const card = (title: string) => screen.getByText(title).closest<HTMLElement>("[data-slot=card]")!
