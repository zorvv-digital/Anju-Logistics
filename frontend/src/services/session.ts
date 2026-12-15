import { api, DEMO_LOGINS } from "@/api"
import type { MasterKind, Session } from "@/domain/types"
import { useSession } from "@/store/sessionStore"

export { DEMO_LOGINS }

/** False when the username or PIN is wrong. */
export async function login(username: string, pin: string) {
  const who = await api.login(username, pin)
  if (who) useSession.setState(who)
  return !!who
}

export async function logout() {
  await api.logout()
  useSession.setState({ role: null, userName: null })
}

// These two are only conveniences, so the screen changes first and saving follows

export async function setCompany(company: Session["company"]) {
  useSession.setState({ company })
  await api.savePreferences({ company })
}

const PICKS_KEPT = 20

/** Remember a pick so it shows at the top of its dropdown next time. */
export async function markRecent(kind: MasterKind, id: string) {
  const before = useSession.getState().recent
  const recent = { ...before, [kind]: [id, ...(before[kind] ?? []).filter((x) => x !== id)].slice(0, PICKS_KEPT) }
  useSession.setState({ recent })
  await api.savePreferences({ recent })
}
