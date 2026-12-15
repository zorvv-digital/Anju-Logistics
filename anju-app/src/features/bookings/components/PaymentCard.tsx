import { Plus, Trash2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { date, money } from "@/lib/format"
import { DEDUCTION_LABEL, type Lr } from "@/domain/types"
import { useStore, type PaymentSide } from "@/store/useStore"
import { PaymentDialog } from "./PaymentDialog"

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
  const addPayment = useStore((s) => s.addPayment)
  const removePayment = useStore((s) => s.removePayment)
  const removeDeduction = useStore((s) => s.removeDeduction)
  const restoreDeduction = useStore((s) => s.restoreDeduction)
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
              <li key={d.id} className="flex items-center justify-between gap-2 py-2">
                <div>
                  <p className="font-medium text-destructive tabular-nums">− {money(d.amount)} deducted</p>
                  <p className="text-xs text-muted-foreground">
                    {date(d.date)} · {DEDUCTION_LABEL[d.reason]}
                    {d.note && ` — ${d.note}`}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Remove deduction"
                  onClick={() => {
                    removeDeduction(lr.id, d.id)
                    toast("Deduction removed", { action: { label: "Undo", onClick: () => restoreDeduction(lr.id, d) } })
                  }}
                >
                  <Trash2 />
                </Button>
              </li>
            ))}
            {payments.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-2 py-2">
                <div>
                  <p className="font-medium tabular-nums">{money(p.amount)}</p>
                  <p className="text-xs text-muted-foreground">
                    {date(p.date)}
                    {p.note && ` · ${p.note}`}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Remove payment"
                  onClick={() => {
                    removePayment(lr.id, side, p.id)
                    toast("Payment removed", { action: { label: "Undo", onClick: () => addPayment(lr.id, side, p) } })
                  }}
                >
                  <Trash2 />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
      <PaymentDialog
        open={open}
        onOpenChange={setOpen}
        title={title}
        balance={balance}
        onSave={(p) => {
          addPayment(lr.id, side, p)
          toast.success("Payment saved")
        }}
      />
    </Card>
  )
}
