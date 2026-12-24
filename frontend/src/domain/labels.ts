import type { Company, DeductionReason, LrStatus, PayMode } from "./types"

export const COMPANIES: Company[] = ["logistics", "roadways", "gujarat"]

export const COMPANY_LABEL: Record<Company, string> = {
  logistics: "Anju Logistics",
  roadways: "Anju Roadways",
  gujarat: "Anju Roadways Gujarat",
}

export const COMPANY_SHORT: Record<Company, string> = { logistics: "Logistics", roadways: "Roadways", gujarat: "Gujarat" }

export const STATUS_LABEL: Record<LrStatus, string> = {
  booked: "Booked",
  in_transit: "On the road",
  delivered: "Delivered",
}

export const PAYMODE_LABEL: Record<PayMode, string> = {
  tbb: "To be billed",
  topay: "To pay (driver collects)",
  paid: "Paid at booking",
}

export const DEDUCTION_LABEL: Record<DeductionReason, string> = {
  commission: "Commission",
  damages: "Damages",
  other: "Others",
}
