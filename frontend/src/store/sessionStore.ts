import { create } from "zustand"
import type { Session } from "@/domain/types"

/** Who is logged in and what they are looking at. Only services change it. */
export const useSession = create<Session>()(() => ({ role: null, userName: null, company: "all", recent: {} }))
