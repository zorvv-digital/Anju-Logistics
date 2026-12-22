import type { BookingInput, Lr } from "@/domain/types"
import { today } from "@/lib/dates"
import { uid } from "./uid"

const NEW_BOOKING = {
  receipts: [], ownerPayments: [], includedIn: null, status: "booked", loadedOn: null, deliveredOn: null, locations: [],
} satisfies Partial<Lr>

/** The booking as it should be saved. Everything the form doesn't send is kept from the existing booking. */
export function applyBooking(input: BookingInput, existing: Lr | null): Lr {
  // Truck, owner and driver details belong to those records, not to the booking
  const { billingGst: _, truckSpec: _t, ownerPhone: _o, driverPhone: _d, newReceipt, newOwnerPayment, ...fields } = input
  const before = existing ?? NEW_BOOKING
  const add = (amount: number, note: string) => (amount > 0 ? [{ id: uid("pay"), date: today(), amount, note }] : [])
  return {
    ...before,
    ...fields,
    id: existing?.id ?? uid("lr"),
    receipts: [...before.receipts, ...add(newReceipt, existing ? "Receipt" : "Received at booking")],
    ownerPayments: [...before.ownerPayments, ...add(newOwnerPayment, existing ? "Paid" : "Paid at booking")],
  }
}
