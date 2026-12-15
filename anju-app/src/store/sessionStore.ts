import { create } from "zustand"
import type { Session } from "@/domain/types"

interface SessionState extends Session {
  /** True once saved data has loaded */
  ready: boolean
}

/** Who is logged in and what they are looking at. Only services change it. */
export const useSession = create<SessionState>()(() => ({ ready: false, role: null, userName: null, company: "all", recent: {} }))
