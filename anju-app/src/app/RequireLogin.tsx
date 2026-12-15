import { Navigate, Outlet } from "react-router-dom"
import { useSession } from "@/store/sessionStore"

/** Wraps every page except login. */
export function RequireLogin() {
  return useSession((s) => s.role) ? <Outlet /> : <Navigate to="/login" replace />
}
