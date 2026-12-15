import { api } from "@/api"
import { useData } from "@/store/dataStore"
import { useSession } from "@/store/sessionStore"

/** Fetch everything once when the app opens. */
export async function loadApp() {
  const { data, session } = await api.load()
  useData.setState(data)
  useSession.setState({ ...session, ready: true })
}

export async function resetDemo() {
  useData.setState(await api.resetDemo())
  useSession.setState({ recent: {} })
}
