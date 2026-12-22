// Placeholder GST / PAN numbers for demo data. They pass the format checks but are
// recognisable as fake: every one has "DMY" where the real PAN letters would be.
// Replace them with the client's real numbers before going live.

const letter = (n: number) => String.fromCharCode(65 + (((n % 26) + 26) % 26))

/** Dummy PAN, e.g. DMYPA1001K. kind "P" = person (truck owner), "F" = firm (party). */
export function dummyPan(i: number, kind: "P" | "F" = "P") {
  return `DMY${kind}${letter(i)}${1001 + i}${letter(i * 7 + 10)}`
}

/** Dummy GSTIN, e.g. 32DMYFA1001K1Z5 (32 = Kerala). */
export function dummyGst(i: number) {
  return `32${dummyPan(i, "F")}1Z${(i * 3 + 5) % 10}`
}

/** Dummy mobile number, e.g. 9000000001. Every one starts 9000000. */
export const dummyPhone = (i: number) => `9000000${String(i % 1000).padStart(3, "0")}`

const DUMMY_SIZES = [
  { tyres: 6, feet: 17, passingMt: 7 },
  { tyres: 10, feet: 22, passingMt: 16 },
  { tyres: 12, feet: 24, passingMt: 20 },
  { tyres: 10, feet: 24, passingMt: 16 },
  { tyres: 14, feet: 32, passingMt: 25 },
  { tyres: 12, feet: 32, passingMt: 25 },
  { tyres: 16, feet: 32, passingMt: 30 },
]
const DUMMY_TOWNS = ["Malappuram", "Kozhikode", "Thrissur", "Ernakulam", "Palakkad", "Kannur", "Kollam", "Kottayam", "Alappuzha", "Kasaragod"]

/** Dummy tyres, length, passing and home town for the i-th truck. */
export const dummyTruckSpec = (i: number) => ({ ...DUMMY_SIZES[i % DUMMY_SIZES.length], homeTown: DUMMY_TOWNS[(i * 3) % DUMMY_TOWNS.length] })
