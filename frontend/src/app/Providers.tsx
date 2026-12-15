import { useEffect, type ReactNode } from "react"
import { toast } from "sonner"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { DataProvider } from "./DataProvider"

/** Anything a screen didn't handle itself, such as a save that failed, still has to reach the user. */
function useFailureMessage() {
  useEffect(() => {
    const onFailure = () => void toast.error("Something went wrong and it may not be saved. Please try again.")
    window.addEventListener("unhandledrejection", onFailure)
    return () => window.removeEventListener("unhandledrejection", onFailure)
  }, [])
}

/** Everything the whole app needs around it. */
export function Providers({ children }: { children: ReactNode }) {
  useFailureMessage()
  return (
    <TooltipProvider>
      <DataProvider>{children}</DataProvider>
      {/* print:hidden so a message still on screen never ends up on the printed LR / invoice */}
      <Toaster position="top-center" className="print:hidden" />
    </TooltipProvider>
  )
}
