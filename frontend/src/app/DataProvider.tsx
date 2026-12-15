import { startTransition, useEffect, useState, type ReactNode } from "react"
import { ErrorState, LoadingState } from "@/components/common/states"
import { loadApp } from "@/services/appData"

/** Loads the app's data once, and shows the app when it is there. */
export function DataProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    // A transition, so the first page appears in one go once its code has arrived too
    loadApp().then(() => startTransition(() => setReady(true)), () => setFailed(true))
  }, [])

  if (ready) return children
  if (!failed) return <LoadingState />
  return (
    <div className="mx-auto max-w-lg p-6">
      <ErrorState message="Your data couldn't be loaded. Nothing was deleted. Reload the page to try again." />
    </div>
  )
}
