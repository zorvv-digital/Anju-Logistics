import type { Truck } from "./types"

/** Common sizes, offered as suggestions. Any other number can be typed. */
export const TYRE_SUGGESTIONS = [6, 10, 12, 14, 16, 18, 22]
export const PASSING_SUGGESTIONS = [7, 10, 12, 16, 20, 25, 30, 35]

export const KERALA_DISTRICTS = [
  "Thiruvananthapuram", "Kollam", "Pathanamthitta", "Alappuzha", "Kottayam", "Idukki", "Ernakulam",
  "Thrissur", "Palakkad", "Malappuram", "Kozhikode", "Wayanad", "Kannur", "Kasaragod",
]

/** "10 wheel · 24 ft · 16 MT · Malappuram", leaving out what is not on file. */
export function truckSpecText(t: Truck | null) {
  if (!t) return ""
  return [t.tyres && `${t.tyres} wheel`, t.feet && `${t.feet} ft`, t.passingMt && `${t.passingMt} MT`, t.homeTown]
    .filter(Boolean)
    .join(" · ")
}
