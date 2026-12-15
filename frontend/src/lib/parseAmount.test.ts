import { expect, test } from "vitest"
import { parseAmount } from "./parseAmount"

test("an empty box is 0, an amount is a number, anything else is NaN", () => {
  expect(["", "  ", "0", "90000", " 12.5 ", "-3"].map(parseAmount)).toEqual([0, 0, 0, 90000, 12.5, -3])
  expect(["abc", "1,000", "₹5", "-"].map(parseAmount)).toEqual([NaN, NaN, NaN, NaN])
})
