import { useSyncExternalStore } from "react"

const MOBILE_BREAKPOINT = 768

function onWidthChange(changed: () => void) {
  const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
  mql.addEventListener("change", changed)
  return () => mql.removeEventListener("change", changed)
}

export const useIsMobile = () => useSyncExternalStore(onWidthChange, () => window.innerWidth < MOBILE_BREAKPOINT)
