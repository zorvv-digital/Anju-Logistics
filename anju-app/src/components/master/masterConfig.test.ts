import { describe, expect, test } from "vitest"
import { labelOf, validateMaster } from "./masterConfig"

describe("New items are checked", () => {
  test("Required details missing", () => {
    expect(validateMaster("parties", {}, [])).toEqual({ name: "Party name is required" })
    expect(validateMaster("trucks", { number: "KL10AB1234" }, [])).toEqual({ ownerId: "Owner is required" })
    expect(validateMaster("places", { name: "  " }, [])).toEqual({ name: "Place name is required" })
  })
  test.each([
    ["parties", "gst", "32AL1PP8511G1ZG", "32ALIPP8511G1Z6"],
    ["parties", "phone", "12345", "9562080175"],
    ["owners", "pan", "ABC", "ABCDE1234F"],
    ["drivers", "phone", "1234567890", "9037002412"],
    ["trucks", "number", "TRUCK", "KL 10 AB 1234"],
  ] as const)("Wrong format: %s %s", (kind, field, bad, good) => {
    const values = { name: "New", number: "KL10AB1234", ownerId: "o1" }
    expect(validateMaster(kind, { ...values, [field]: bad }, [])[field]).toMatch(/should be|Enter a/)
    expect(validateMaster(kind, { ...values, [field]: good }, [])).toEqual({})
  })
  test("Duplicate", () => {
    expect(validateMaster("parties", { name: " alpha TRADERS " }, ["Alpha Traders"]).name).toBe("This party already exists")
    expect(validateMaster("trucks", { number: "KL10AB1234", ownerId: "o1" }, ["kl10ab1234"]).number).toBe("This truck already exists")
  })
})

test("trucks are shown by number, everything else by name", () => {
  expect(labelOf("trucks", { id: "t", number: "KL10AB1234", ownerId: null })).toBe("KL10AB1234")
  expect(labelOf("places", { id: "p", name: "Cochin" })).toBe("Cochin")
})
