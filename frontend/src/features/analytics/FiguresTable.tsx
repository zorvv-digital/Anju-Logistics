import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { Point } from "@/domain/analytics"
import type { Totals } from "@/domain/money"
import { money } from "@/lib/format"
import { cn } from "@/lib/utils"

/** The chart's figures as a table, with a total. */
export function FiguresTable({ points, total }: { points: Point[]; total: Totals }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Period</TableHead>
          <TableHead className="text-right">Bookings</TableHead>
          <TableHead className="text-right">Billed</TableHead>
          <TableHead className="text-right">Freight</TableHead>
          <TableHead className="text-right">Profit</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody className="tabular-nums">
        {points.map(({ from, title, t }) => (
          <TableRow key={from}>
            <TableCell>{title}</TableCell>
            <TableCell className="text-right">{t.count}</TableCell>
            <TableCell className="text-right">{money(t.bill)}</TableCell>
            <TableCell className="text-right">{money(t.freight)}</TableCell>
            <TableCell className={cn("text-right", t.profit < 0 && "text-destructive")}>{money(t.profit)}</TableCell>
          </TableRow>
        ))}
        <TableRow className="font-medium">
          <TableCell>Total</TableCell>
          <TableCell className="text-right">{total.count}</TableCell>
          <TableCell className="text-right">{money(total.bill)}</TableCell>
          <TableCell className="text-right">{money(total.freight)}</TableCell>
          <TableCell className="text-right">{money(total.profit)}</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  )
}
