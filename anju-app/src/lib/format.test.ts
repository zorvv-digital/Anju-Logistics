import { afterEach, describe, expect, test, vi } from "vitest"
import { date, inWords, localIso, money, moneyShort, text, today, uid } from "./format"
import { GST, normalizeGst } from "@/domain/gst"

describe("Amount in words", () => {
  test.each([
    [0, "Zero"],
    [7, "Seven"],
    [15, "Fifteen"],
    [42, "Forty Two"],
    [100, "One Hundred"],
    [90000, "Ninety Thousand"], // Round thousands
    [125500, "One Lakh Twenty Five Thousand Five Hundred"], // Lakhs
    [20304050, "Two Crore Three Lakh Four Thousand Fifty"],
    [99.6, "One Hundred"],
  ])("%s → %s", (n, words) => expect(inWords(n)).toBe(words))
})

describe("money", () => {
  test("Indian grouping", () => {
    expect(money(125500)).toBe("₹1,25,500")
    expect(money(null)).toBe("—")
  })
  test("short form for tiles", () => {
    expect([950, 38000, 240000, 12500000, -38000].map(moneyShort)).toEqual(["₹950", "₹38K", "₹2.4L", "₹1.3Cr", "₹-38K"])
  })
})

describe("dates", () => {
  afterEach(() => void vi.setSystemTime(new Date()))
  test("shown as day, month, year", () => {
    expect(date("2026-09-17")).toMatch(/^17 Sept? 2026$/)
    expect([date(null), date(""), date("nonsense")]).toEqual(["—", "—", "—"])
  })
  test("today is the local day, even before 5:30 am", () => {
    vi.setSystemTime(new Date("2026-11-25T03:00:00+05:30"))
    expect(today()).toBe("2026-11-25")
    expect(localIso(new Date(2026, 0, 5))).toBe("2026-01-05")
  })
})

test("blank text shows a dash", () => {
  expect([text("a"), text("  "), text(null)]).toEqual(["a", "—", "—"])
})

test("ids are different each time", () => {
  expect(new Set(Array.from({ length: 50 }, () => uid("lr"))).size).toBe(50)
  expect(uid("lr")).toMatch(/^lr/)
})

test("GST numbers are tidied and checked", () => {
  expect(normalizeGst(" 32alipp 8511g1z6 ")).toBe("32ALIPP8511G1Z6")
  expect(GST[0].test("32ALIPP8511G1Z6")).toBe(true)
  expect(GST[0].test("32AL1PP8511G1ZG")).toBe(false)
  expect(GST[0].test("32ALIPP8511G1Z")).toBe(false)
})
