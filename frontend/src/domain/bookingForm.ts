import { today } from "@/lib/dates"
import { money } from "@/lib/format"
import { parseAmount } from "@/lib/parseAmount"
import { billingPartyId } from "./bookings"
import { GST, normalizeGst } from "./gst"
import { PHONE } from "./masters"
import type { BillTo, BookingInput, Company, Lr, PayMode } from "./types"

/** Form-side shape: amounts kept as text so inputs can be empty while typing. */
export interface LrDraft {
  id?: string
  company: Company
  lrNo: string
  date: string
  consignorId: string | null
  consigneeId: string | null
  from: string
  to: string
  material: string
  billTo: BillTo
  /** Billing party when billTo is "other" */
  billToPartyId: string | null
  /** GST of the billing party — auto-filled from the party, saved back to it on save */
  billingGst: string
  billAmount: string
  discount: string
  /** Amount received from the party with this save (added as a new receipt) */
  receipt: string
  payMode: PayMode
  truckId: string | null
  /** Filled in from the truck, its owner and the driver when picked. Changes are saved back to them. */
  tyres: string
  feet: string
  passingMt: string
  homeTown: string
  ownerPhone: string
  driverId: string | null
  driverPhone: string
  freight: string
  /** Amount paid to the truck owner with this save (added as a new owner payment) */
  paid: string
  remarks: string
}

export type LrErrors = Partial<Record<keyof LrDraft, string>>

export const emptyDraft = (company: Company, lrNo: number): LrDraft => ({
  company, lrNo: String(lrNo), date: today(), consignorId: null, consigneeId: null, from: "", to: "",
  material: "", billTo: "consignee", billToPartyId: null, billingGst: "", billAmount: "", discount: "", receipt: "", payMode: "tbb", truckId: null,
  ...NO_TRUCK, driverId: null, driverPhone: "", freight: "", paid: "", remarks: "",
})

/** The truck fields when no truck is picked. */
export const NO_TRUCK = { tyres: "", feet: "", passingMt: "", homeTown: "", ownerPhone: "" }

export const draftFromLr = (lr: Lr, gstOf: (partyId: string | null) => string): LrDraft => ({
  id: lr.id, company: lr.company, lrNo: String(lr.lrNo), date: lr.date, consignorId: lr.consignorId,
  consigneeId: lr.consigneeId, from: lr.from, to: lr.to, material: lr.material, billTo: lr.billTo,
  billToPartyId: lr.billToPartyId ?? null, billingGst: gstOf(billingPartyId(lr)),
  billAmount: String(lr.billAmount || ""), discount: String(lr.discount || ""), receipt: "", payMode: lr.payMode,
  truckId: lr.truckId, ...NO_TRUCK, driverId: lr.driverId, driverPhone: "", freight: String(lr.freight || ""), paid: "", remarks: lr.remarks ?? "",
})

/** What is still to collect after the receipts already saved (before this form's new receipt). */
export const billBalance = (d: LrDraft, alreadyReceived: number) =>
  Math.max(0, parseAmount(d.billAmount) - parseAmount(d.discount) - alreadyReceived)

/** What is still owed to the truck owner after payments already saved (before this form's new payment). */
export const ownerBalance = (d: LrDraft, alreadyPaid: number) => Math.max(0, parseAmount(d.freight) - alreadyPaid)

/** Money already saved on the LR being edited (0 for a new one). */
export interface AlreadySaved {
  received: number
  ownerPaid: number
}

export function validateLr(
  d: LrDraft,
  taken: (company: Company, lrNo: number) => boolean,
  { received: alreadyReceived, ownerPaid: alreadyPaid }: AlreadySaved = { received: 0, ownerPaid: 0 },
): LrErrors {
  const e: LrErrors = {}
  const no = Number(d.lrNo)
  if (!Number.isInteger(no) || no <= 0) e.lrNo = "Enter a valid LR number"
  else if (taken(d.company, no)) e.lrNo = `LR ${no} already exists in this company`
  if (!d.date) e.date = "Pick a date"
  if (!d.consignorId) e.consignorId = "Choose the consignor"
  if (!d.consigneeId) e.consigneeId = "Choose the consignee"
  else if (d.consigneeId === d.consignorId) e.consigneeId = "Consignor and consignee can't be the same"
  if (d.billTo === "other" && !d.billToPartyId) e.billToPartyId = "Choose the billing party, or add a new one"
  if (d.billingGst && !GST[0].test(d.billingGst)) e.billingGst = GST[1]
  if (!d.from) e.from = "Choose starting place"
  if (!d.to) e.to = "Choose destination"
  if (!d.material.trim()) e.material = "Write what is being sent"
  for (const k of ["billAmount", "discount", "receipt", "freight", "paid"] as const) {
    const v = parseAmount(d[k])
    if (Number.isNaN(v) || v < 0) e[k] = "Enter an amount in rupees"
  }
  // Imported LRs billed under another LR ("Incl in LR#") legitimately have 0, so only enforce on new ones
  if (!d.id && !e.billAmount && parseAmount(d.billAmount) === 0) e.billAmount = "Enter the bill amount"
  if (d.freight && !d.truckId) e.truckId = "Choose the truck this freight is for"
  for (const k of ["ownerPhone", "driverPhone"] as const) {
    if (d[k].trim() && !PHONE[0].test(d[k].replace(/\s/g, ""))) e[k] = PHONE[1]
  }
  if (d.tyres.trim() && !/^\d{1,2}$/.test(d.tyres.trim())) e.tyres = "Enter the number of tyres, like 10"
  for (const k of ["feet", "passingMt"] as const) {
    const v = Number(d[k].trim())
    if (d[k].trim() && !(v > 0 && v < 1000)) e[k] = "Enter a number, like 24"
  }
  if (parseAmount(d.discount) > parseAmount(d.billAmount)) e.discount = "Discount can't be more than the bill"
  if (!e.receipt && d.payMode !== "topay" && parseAmount(d.receipt) > billBalance(d, alreadyReceived)) {
    e.receipt = `Only ${money(billBalance(d, alreadyReceived))} is left to collect`
  }
  if (!e.paid && d.payMode !== "topay" && parseAmount(d.paid) > 0) {
    if (!d.truckId) e.paid = "Choose the truck first"
    else if (parseAmount(d.paid) > ownerBalance(d, alreadyPaid)) e.paid = `Only ${money(ownerBalance(d, alreadyPaid))} is due to the owner`
  }
  return e
}

export const margin = (d: LrDraft) => parseAmount(d.billAmount) - parseAmount(d.discount) - parseAmount(d.freight)

const numberOrNull = (s: string) => (s.trim() ? Number(s.trim()) : null)

/** Turn a valid form into what gets saved. */
export function toBookingInput(d: LrDraft): BookingInput {
  const topay = d.payMode === "topay"
  return {
    id: d.id,
    company: d.company,
    lrNo: Number(d.lrNo),
    date: d.date,
    consignorId: d.consignorId!,
    consigneeId: d.consigneeId!,
    from: d.from,
    to: d.to,
    material: d.material.trim(),
    billTo: d.billTo,
    billToPartyId: d.billTo === "other" ? d.billToPartyId : null,
    billingGst: normalizeGst(d.billingGst) || null,
    billAmount: parseAmount(d.billAmount),
    discount: parseAmount(d.discount),
    payMode: d.payMode,
    newReceipt: topay ? 0 : parseAmount(d.receipt),
    truckId: d.truckId,
    truckSpec: d.truckId
      ? { tyres: numberOrNull(d.tyres), feet: numberOrNull(d.feet), passingMt: numberOrNull(d.passingMt), homeTown: d.homeTown.trim() || null }
      : null,
    ownerPhone: (d.truckId && d.ownerPhone.replace(/\s/g, "")) || null,
    driverId: d.driverId,
    driverPhone: (d.driverId && d.driverPhone.replace(/\s/g, "")) || null,
    freight: parseAmount(d.freight),
    newOwnerPayment: topay || !d.truckId ? 0 : parseAmount(d.paid),
    remarks: d.remarks.trim() || null,
  }
}

/** Everything wrong with the form, given the other bookings and the GST on file for the billing party. */
export function checkBooking(d: LrDraft, lrs: Lr[], gstOnFile: string, already: AlreadySaved): LrErrors {
  const taken = (company: Company, lrNo: number) => lrs.some((l) => l.company === company && l.lrNo === lrNo && l.id !== d.id)
  const errors = validateLr(d, taken, already)
  // Only check a GST the user typed or changed. One already on file (e.g. imported from the
  // client's sheet) must never block a booking for that party.
  if (errors.billingGst && normalizeGst(d.billingGst) === normalizeGst(gstOnFile)) delete errors.billingGst
  return errors
}
