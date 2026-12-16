import { billingPartyId } from "./bookings"
import { COMPANY_LABEL, STATUS_LABEL } from "./labels"
import type { Lookups } from "./lookups"
import { lrMoney } from "./money"
import type { Lr } from "./types"

/** Same column names as the client's current Excel. */
export const COLUMNS = [
  "Company", "Date", "LR NO", "Consignor Name", "Consignee Name", "Place From", "Place To", "Material Description",
  "INV NO", "Billing Party", "GST No Billing Party", "Billing Amount", "Receipts", "Discount /TDS", "Billing Balance",
  "Vehicle No", "Freight", "Paid", "Deductions", "Balance", "Owner/Brocker Name", "Owner/Brocker Number", "Driver Name", "Driver No",
  "Owner/Brocker PAN", "Status",
] as const

export type SheetRow = Record<(typeof COLUMNS)[number], string | number>

export function toRow(lr: Lr, look: Lookups): SheetRow {
  const m = lrMoney(lr)
  const payer = look.party(billingPartyId(lr))
  const truck = look.truck(lr.truckId)
  const owner = look.owner(truck?.ownerId ?? null)
  const driver = look.driver(lr.driverId)
  return {
    Company: COMPANY_LABEL[lr.company], Date: lr.date, "LR NO": lr.lrNo,
    "Consignor Name": look.party(lr.consignorId)?.name ?? "", "Consignee Name": look.party(lr.consigneeId)?.name ?? "",
    "Place From": lr.from, "Place To": lr.to, "Material Description": lr.material, "INV NO": lr.lrNo,
    "Billing Party": payer?.name ?? "", "GST No Billing Party": payer?.gst ?? "", "Billing Amount": m.bill,
    Receipts: m.received, "Discount /TDS": lr.discount, "Billing Balance": m.toCollect, "Vehicle No": truck?.number ?? "",
    Freight: m.freight, Paid: lr.payMode === "topay" ? "TOPAY" : m.ownerPaid,
    Deductions: m.ownerDeducted, Balance: m.toPayOwner,
    "Owner/Brocker Name": owner?.name ?? "", "Owner/Brocker Number": owner?.phone ?? "", "Driver Name": driver?.name ?? "",
    "Driver No": driver?.phone ?? "", "Owner/Brocker PAN": owner?.pan ?? "", Status: STATUS_LABEL[lr.status],
  }
}
