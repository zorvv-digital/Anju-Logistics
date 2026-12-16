import type { Api } from "./contract"
import { localApi } from "./local"

/** The one place that decides where data lives. Point this at the real backend when it exists. */
export const api: Api = localApi

/** Shown as shortcuts on the login page. Goes away with the stand-in. */
export { DEMO_LOGINS } from "./local/session"
