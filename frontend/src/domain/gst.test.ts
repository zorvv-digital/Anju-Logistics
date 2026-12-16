import { expect, test } from "vitest"
import { GST, normalizeGst } from "./gst"

test("GST numbers are tidied and checked", () => {
  expect(normalizeGst(" 32alipp 8511g1z6 ")).toBe("32ALIPP8511G1Z6")
  expect(GST[0].test("32ALIPP8511G1Z6")).toBe(true)
  expect(GST[0].test("32AL1PP8511G1ZG")).toBe(false)
  expect(GST[0].test("32ALIPP8511G1Z")).toBe(false)
})
