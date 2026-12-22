import { api } from "@/api"
import type { BookingInput, LrStatus, NewPayment, OwnerDeduction, PaymentSide } from "@/domain/types"
import { putLrs, putMaster } from "@/store/dataStore"

export async function saveBooking(input: BookingInput) {
  const { booking, party, truck, owner, driver } = await api.saveBooking(input)
  if (party) putMaster("parties", party)
  if (truck) putMaster("trucks", truck)
  if (owner) putMaster("owners", owner)
  if (driver) putMaster("drivers", driver)
  putLrs([booking])
  return booking
}

export async function addPayment(lrId: string, side: PaymentSide, payment: NewPayment) {
  putLrs([await api.addPayment(lrId, side, payment)])
}

export async function removePayment(lrId: string, side: PaymentSide, paymentId: string) {
  putLrs([await api.removePayment(lrId, side, paymentId)])
}

export async function removeDeduction(lrId: string, deductionId: string) {
  putLrs([await api.removeDeduction(lrId, deductionId)])
}

export async function restoreDeduction(lrId: string, deduction: OwnerDeduction) {
  putLrs([await api.restoreDeduction(lrId, deduction)])
}

export async function setStatus(lrId: string, status: LrStatus) {
  putLrs([await api.setStatus(lrId, status)])
}

export async function addLocation(lrId: string, place: string) {
  putLrs([await api.addLocation(lrId, place)])
}
