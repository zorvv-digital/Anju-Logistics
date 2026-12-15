import { createElement, lazy, useState, type ComponentType } from "react"

/**
 * A page whose code is downloaded the first time it is opened, or earlier with preload().
 * Once downloaded it shows at once, without a loading state in between.
 */
export function lazyPage(load: () => Promise<ComponentType>) {
  let Loaded: ComponentType | undefined
  const preload = async () => void (Loaded ??= await load())

  const Waiting = lazy(async () => {
    try {
      return { default: await load() }
    } catch {
      throw new Error("This page couldn't be opened. Check your internet and reload the page.")
    }
  })

  function LazyPage() {
    // Chosen once per visit, so a page that is open never restarts when its download finishes
    const [Page] = useState<ComponentType>(() => Loaded ?? Waiting)
    return createElement(Page)
  }
  return Object.assign(LazyPage, { preload })
}
