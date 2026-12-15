import { lazy, type ComponentType } from "react"

/** A page whose code is downloaded the first time it is opened. */
export const lazyPage = (load: () => Promise<ComponentType>) =>
  lazy(async () => {
    try {
      return { default: await load() }
    } catch {
      throw new Error("This page couldn't be opened. Check your internet and reload the page.")
    }
  })
