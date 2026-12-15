import { Plus } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DEDUCTION_LABEL } from "@/domain/labels"
import type { Lr, PaymentSide } from "@/domain/types"
import { date, money } from "@/lib/format"
import { addPayment, removeDeduction, removePayment, restoreDeduction } from "@/services/bookings"
import { PaymentDialog } from "./PaymentDialog"
import { PaymentRow } from "./PaymentRow"

interface Props {
  lr: Lr
  side: PaymentSide
  title: string
  total: number
  balance: number
  /** Shown instead of the list when money doesn't pass through Anju (To pay) */
  blockedReason?: string | null
}

export function PaymentCard({ lr, side, title, total, balance, blockedReason }: Props) {
  const [open, setOpen] = useState(false)
  const payments = lr[side]
  // Commission / damage deductions belong with the owner's payments
  const deductions = side === "ownerPayments" && !blockedReason ? (lr.ownerDeductions ?? []) : []

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>
          {money(total)} total ·{" "}
          <span className={balance > 0 ? "font-medium text-destructive" : "text-emerald-600"}>
            {balance > 0 ? `${money(balance)} left` : "Settled"}
          </span>
        </CardDescription>
        {!blockedReason && balance > 0 && (
          <CardAction>
            <Button size="sm" onClick={() => setOpen(true)}>
              <Plus /> Add
            </Button>
          </CardAction>
        )}
      </CardHeader>
      <CardContent>
        {blockedReason ? (
          <p className="text-sm text-muted-foreground">{blockedReason}</p>
        ) : payments.length === 0 && deductions.length === 0 ? (
          <p className="text-sm text-muted-foreground">No payments yet.</p>
        ) : (
          <ul className="divide-y text-sm">
            {deductions.map((d) => (
              <PaymentRow
                key={d.id}
                kind="Deduction"
                amount={`− ${money(d.amount)} deducted`}
                details={`${date(d.date)} · ${DEDUCTION_LABEL[d.reason]}${d.note ? ` — ${d.note}` : ""}`}
                onRemove={() => removeDeduction(lr.id, d.id)}
                onUndo={() => restoreDeduction(lr.id, d)}
              />
            ))}
            {payments.map((p) => (
              <PaymentRow
                key={p.id}
                kind="Payment"
                amount={money(p.amount)}
                details={`${date(p.date)}${p.note ? ` · ${p.note}` : ""}`}
                onRemove={() => removePayment(lr.id, side, p.id)}
                onUndo={() => addPayment(lr.id, side, p)}
              />
            ))}
          </ul>
        )}
      </CardContent>
      <PaymentDialog
        open={open}
        onOpenChange={setOpen}
        title={title}
        balance={balance}
        onSave={async (p) => {
          await addPayment(lr.id, side, p)
          toast.success("Payment saved")
        }}
      />
    </Card>
  )
}
