import { useEffect, useState, type ReactNode } from "react"
import { ErrorState, LoadingState } from "@/components/common/states"
import { loadApp } from "@/services/appData"
import { useSession } from "@/store/sessionStore"

/** Loads the app's data once, and shows the app when it is there. */
export function DataProvider({ children }: { children: ReactNode }) {
  const ready = useSession((s) => s.ready)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    loadApp().catch(() => setFailed(true))
  }, [])

  if (ready) return children
  if (!failed) return <LoadingState />
  return (
    <div className="mx-auto max-w-lg p-6">
      <ErrorState message="Your data couldn't be loaded. Nothing was deleted. Reload the page to try again." />
    </div>
  )
}
