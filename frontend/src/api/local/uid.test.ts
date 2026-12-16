import { expect, test } from "vitest"
import { uid } from "./uid"

test("ids are different each time", () => {
  expect(new Set(Array.from({ length: 50 }, () => uid("lr"))).size).toBe(50)
  expect(uid("lr")).toMatch(/^lr/)
})
