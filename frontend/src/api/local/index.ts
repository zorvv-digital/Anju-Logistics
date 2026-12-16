import type { Api } from "../contract"
import * as bookings from "./bookings"
import { load, resetDemo } from "./localDb"
import { addMaster } from "./masters"
import * as session from "./session"

/**
 * Stand-in for the backend, kept in browser storage. It does what the server will do: decides ids and
 * dates, and saves each request in one go. Delete this folder once the real backend is connected.
 */
export const localApi: Api = {
  load,
  saveBooking: bookings.saveBooking,
  addPayment: bookings.addPayment,
  removePayment: bookings.removePayment,
  removeDeduction: bookings.removeDeduction,
  restoreDeduction: bookings.restoreDeduction,
  setStatus: bookings.setStatus,
  addLocation: bookings.addLocation,
  settleOwner: bookings.settleOwner,
  addMaster,
  login: session.login,
  logout: session.logout,
  savePreferences: session.savePreferences,
  resetDemo,
}
