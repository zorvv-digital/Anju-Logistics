/** Indian rupees in words, for the invoice ("Rs. Ninety Thousand Only") */
export function inWords(n: number): string {
  const a = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve",
    "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"]
  const b = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"]
  const two = (x: number) => (x < 20 ? a[x] : `${b[Math.floor(x / 10)]} ${a[x % 10]}`.trim())
  const three = (x: number) => (x >= 100 ? `${a[Math.floor(x / 100)]} Hundred ${two(x % 100)}` : two(x)).trim()
  n = Math.round(n)
  if (n === 0) return "Zero"
  const parts: string[] = []
  const units: [number, string][] = [[1e7, "Crore"], [1e5, "Lakh"], [1e3, "Thousand"]]
  for (const [size, name] of units) {
    if (n >= size) {
      parts.push(`${three(Math.floor(n / size))} ${name}`)
      n %= size
    }
  }
  if (n) parts.push(three(n))
  return parts.join(" ")
}
