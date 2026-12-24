import type { Company } from "@/domain/types"

// From the client's current invoice. Roadways and Roadways Gujarat GST/PAN not provided yet — ask the client (Q44).
export const LETTERHEAD: Record<Company, { name: string; gst: string; pan: string }> = {
  logistics: { name: "ANJU LOGISTICS", gst: "24COOPB8522C1Z8", pan: "COOPB8522C" },
  roadways: { name: "ANJU ROADWAYS", gst: "—", pan: "—" },
  gujarat: { name: "ANJU ROADWAYS GUJARAT", gst: "—", pan: "—" },
}

export const ADDRESS = "C-11, Bijal Business Center, Nr Aslali Circle Ring Road, Aslali, Ahmedabad - 382427, Gujarat"
export const CONTACT = "Phone: +91 8320015545, 9562080175 · anjulogisticsinfo@gmail.com · www.anjulogistics.com"

export const BANKS = [
  "HDFC Bank, Narol Branch · A/c 99900007571155 · IFSC HDFC0005303",
  "Federal Bank, Makarpura, Baroda · A/c 18060200004277 · IFSC FDRL0001806",
]
