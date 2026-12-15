import { CompanyBadge } from "@/components/common/badges"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { byCompany } from "@/domain/bookings"
import { COMPANIES } from "@/domain/labels"
import { profitMargin, totals } from "@/domain/money"
import type { Lr } from "@/domain/types"
import { money } from "@/lib/format"
import { cn } from "@/lib/utils"

/** The period's figures for each company. */
export function CompanyBreakdown({ lrs, label }: { lrs: Lr[]; label: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>By company</CardTitle>
        <CardDescription>{label}</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Company</TableHead>
              <TableHead className="text-right">Bookings</TableHead>
              <TableHead className="text-right">Billed</TableHead>
              <TableHead className="text-right">Profit</TableHead>
              <TableHead className="text-right">Margin</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="tabular-nums">
            {COMPANIES.map((company) => {
              const t = totals(byCompany(lrs, company))
              return (
                <TableRow key={company}>
                  <TableCell><CompanyBadge company={company} /></TableCell>
                  <TableCell className="text-right">{t.count}</TableCell>
                  <TableCell className="text-right">{money(t.bill)}</TableCell>
                  <TableCell className={cn("text-right", t.profit < 0 && "text-destructive")}>{money(t.profit)}</TableCell>
                  <TableCell className="text-right">{t.bill ? `${Math.round(profitMargin(t) * 100)}%` : "—"}</TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
