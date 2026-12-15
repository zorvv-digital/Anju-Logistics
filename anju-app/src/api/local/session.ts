import type { Role, Session } from "@/domain/types"
import type { Login } from "../contract"
import { update } from "./localDb"

// ponytail: demo-only logins in the browser, not secure. Real auth comes with the backend.
export const DEMO_LOGINS: { username: string; pin: string; role: Role; userName: string }[] = [
  { username: "owner", pin: "1111", role: "owner", userName: "Owner" },
  { username: "accounts", pin: "2222", role: "accountant", userName: "Accountant" },
]

export async function login(username: string, pin: string): Promise<Login | null> {
  const user = DEMO_LOGINS.find((u) => u.username === username.trim().toLowerCase() && u.pin === pin)
  if (!user) return null
  const { role, userName } = user
  update(() => ({ role, userName }))
  return { role, userName }
}

export async function logout() {
  update(() => ({ role: null, userName: null }))
}

export async function savePreferences(patch: Partial<Pick<Session, "company" | "recent">>) {
  update(() => patch)
}
