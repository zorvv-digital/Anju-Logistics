import { ChevronDown, MinusCircle, X } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { CompanyBadge } from "@/components/common/badges"
import { Field } from "@/components/common/Field"
import { SimpleSelect } from "@/components/common/SimpleSelect"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { fillInOrder, lrMoney, oldestFirst, type SettleLine } from "@/domain/money"
import { date, money, today } from "@/lib/format"
import { DEDUCTION_LABEL, type DeductionReason, type Lr } from "@/domain/types"
import { cn } from "@/lib/utils"
import type { useOwnerDues } from "@/store/selectors"
import { useStore } from "@/store/useStore"

export type Due = ReturnType<typeof useOwnerDues>[number]

interface Row {
  lr: Lr
  due: number
  pay: string
  /** Deduction box shown */
  deducting: boolean
  ded: string
  reason: DeductionReason
  note: string
}

const REASONS = (Object.keys(DEDUCTION_LABEL) as DeductionReason[]).map((value) => ({ value, label: DEDUCTION_LABEL[value] }))

/** "" counts as 0; anything that isn't a plain amount is NaN */
const num = (s: string) => (s.trim() === "" ? 0 : Number(s))
const round = (n: number) => Math.round(n * 100) / 100
/** Like num, but a half-typed amount counts as 0 in totals */
const safe = (n: number) => (Number.isNaN(n) ? 0 : n)
const dedOf = (r: Row) => (r.deducting ? num(r.ded) : 0)
/** Most that can still be paid on this trip once the deduction is taken off */
const capOf = (r: Row) => Math.max(0, r.due - safe(dedOf(r)))

/** Wrong amounts: shown as soon as they're typed */
function amountError(r: Row): string | null {
  const pay = num(r.pay), ded = dedOf(r)
  if (Number.isNaN(pay) || pay < 0) return "Enter the amount in rupees"
  if (Number.isNaN(ded) || ded < 0) return "Enter the deduction in rupees"
  if (round(pay + ded) > r.due) return `Only ${money(r.due)} is due on this trip`
  return null
}

/** Everything wrong with a trip, including a missing reason (shown once Pay is pressed) */
function rowError(r: Row): string | null {
  return amountError(r) ?? (dedOf(r) > 0 && r.reason === "other" && !r.note.trim() ? "Write the reason for the deduction" : null)
}

/**
 * Pay a truck owner. Trips are listed one line each; clicking a trip opens it to change its
 * amount or add a deduction (commission, damages, or another reason written down).
 * Typing a total spreads it over the trips oldest first.
 */
export function SettleDialog({ due, onClose }: { due: Due | null; onClose: () => void }) {
  const settleOwner = useStore((s) => s.settleOwner)
  const [rows, setRows] = useState<Row[]>(() =>
    oldestFirst(due?.lrs ?? []).map((lr) => {
      const d = lrMoney(lr).toPayOwner
      return { lr, due: d, pay: String(d), deducting: false, ded: "", reason: "commission", note: "" }
    }),
  )
  /** The one trip opened for editing */
  const [openId, setOpenId] = useState<string | null>(null)
  const [total, setTotal] = useState(due ? String(due.due) : "")
  const [day, setDay] = useState(today())
  const [note, setNote] = useState("")
  const [showErrors, setShowErrors] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const payTotal = round(rows.reduce((t, r) => t + safe(num(r.pay)), 0))
  const dedTotal = round(rows.reduce((t, r) => t + safe(dedOf(r)), 0))
  const owed = due?.due ?? 0
  const left = round(Math.max(0, owed - payTotal - dedTotal))

  /** Typing a total re-spreads it over the trips, oldest first */
  const spread = (value: string) => {
    setTotal(value)
    setFormError(null)
    const n = Number(value)
    if (value.trim() === "" || Number.isNaN(n) || n < 0) return
    setRows((rs) => {
      const takes = fillInOrder(rs.map(capOf), n)
      return rs.map((r, i) => ({ ...r, pay: String(takes[i]) }))
    })
  }

  /** Change one trip; the total follows the trips */
  const patch = (i: number, p: Partial<Row>) => {
    setFormError(null)
    const next = rows.map((r, k) => {
      if (k !== i) return r
      const r2 = { ...r, ...p }
      // A new or bigger deduction comes off this trip's payment first
      if (("ded" in p || "deducting" in p) && num(r2.pay) > capOf(r2)) r2.pay = String(capOf(r2))
      return r2
    })
    setRows(next)
    setTotal(String(round(next.reduce((t, r) => t + safe(num(r.pay)), 0))))
  }

  const confirm = () => {
    if (!due) return
    setShowErrors(true)
    const bad = rows.find(rowError)
    if (bad) {
      setOpenId(bad.lr.id) // open the trip that needs fixing
      return setFormError("Fix the highlighted trip")
    }
    if (payTotal + dedTotal <= 0) return setFormError("Enter an amount to pay or a deduction")
    if (!day) return setFormError("Pick a date")
    const lines: SettleLine[] = rows
      .map((r) => ({
        lrId: r.lr.id,
        pay: num(r.pay),
        deduction: dedOf(r) > 0 ? { amount: dedOf(r), reason: r.reason, note: r.note.trim() || null } : undefined,
      }))
      .filter((l) => l.pay > 0 || l.deduction)
    settleOwner(day, note.trim() || (left > 0 ? "Part payment" : "Weekly settlement"), lines)
    const name = due.owner?.name ?? "owner"
    toast.success(
      [payTotal > 0 && `${money(payTotal)} paid to ${name}`, dedTotal > 0 && `${money(dedTotal)} deducted`, left > 0 && `${money(left)} still due`]
        .filter(Boolean)
        .join(" · "),
    )
    onClose()
  }

  return (
    <Dialog open={!!due} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Pay {due?.owner?.name}</DialogTitle>
          <DialogDescription>
            {money(owed)} due across {rows.length} trip{rows.length > 1 ? "s" : ""}. Click a trip to change its amount or make a deduction.
          </DialogDescription>
        </DialogHeader>
        <form
          className="grid gap-3"
          onSubmit={(e) => {
            e.preventDefault()
            confirm()
          }}
        >
          <Field label="Total to pay now (₹)" htmlFor="settle-amount" hint="Spread over the trips, oldest first.">
            <div className="flex gap-2">
              <Input
                id="settle-amount"
                autoFocus
                inputMode="decimal"
                value={total}
                onFocus={(e) => e.target.select()}
                onChange={(e) => spread(e.target.value)}
              />
              <Button type="button" variant="outline" onClick={() => spread(String(rows.reduce((t, r) => t + capOf(r), 0)))}>
                Full
              </Button>
            </div>
          </Field>

          <ul className="divide-y overflow-hidden rounded-xl border">
            {rows.map((r, i) => {
              const open = openId === r.lr.id
              const err = showErrors ? rowError(r) : amountError(r)
              const pay = safe(num(r.pay)), ded = safe(dedOf(r))
              const rowLeft = round(r.due - pay - ded)
              return (
                <li key={r.lr.id} className={cn(open && "bg-muted/40")}>
                  {/* One line per trip; click to open */}
                  <button
                    type="button"
                    aria-expanded={open}
                    className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-muted/60"
                    onClick={() => setOpenId(open ? null : r.lr.id)}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5 font-medium whitespace-nowrap">
                        LR {r.lr.lrNo} <CompanyBadge company={r.lr.company} short />
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {date(r.lr.date)} · {r.lr.to}
                      </span>
                    </span>
                    <span className="text-right text-sm tabular-nums">
                      <span className={cn("block font-semibold", err && "text-destructive")}>
                        {money(pay)}
                        {pay !== r.due && <span className="font-normal text-muted-foreground"> of {money(r.due)}</span>}
                      </span>
                      {ded > 0 && (
                        <span className="block text-xs text-destructive">
                          − {money(ded)} {DEDUCTION_LABEL[r.reason].toLowerCase()}
                        </span>
                      )}
                    </span>
                    <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
                  </button>

                  {open && (
                    <div className="grid gap-3 px-3 pt-1 pb-3">
                      <div className="flex flex-wrap items-end gap-2">
                        <Field label="Pay on this trip (₹)" htmlFor={`pay-${r.lr.id}`} className="w-36">
                          <Input
                            id={`pay-${r.lr.id}`}
                            autoFocus
                            inputMode="decimal"
                            className="bg-card tabular-nums"
                            value={r.pay}
                            aria-invalid={!!err}
                            onFocus={(e) => e.target.select()}
                            onChange={(e) => patch(i, { pay: e.target.value })}
                          />
                        </Field>
                        {!r.deducting && (
                          <Button type="button" variant="outline" className="text-destructive" onClick={() => patch(i, { deducting: true })}>
                            <MinusCircle /> Deduct
                          </Button>
                        )}
                      </div>

                      {r.deducting && (
                        <div className="grid gap-2 rounded-lg bg-tint-rose/60 p-2.5 sm:grid-cols-[8rem_1fr_auto] sm:items-end">
                          <Field label="Deduction (₹)" htmlFor={`ded-${r.lr.id}`}>
                            <Input
                              id={`ded-${r.lr.id}`}
                              autoFocus
                              inputMode="decimal"
                              placeholder="0"
                              className="bg-card tabular-nums"
                              value={r.ded}
                              onChange={(e) => patch(i, { ded: e.target.value })}
                            />
                          </Field>
                          <Field label="Reason" htmlFor={`reason-${r.lr.id}`}>
                            <SimpleSelect<DeductionReason> id={`reason-${r.lr.id}`} value={r.reason} options={REASONS} onChange={(v) => patch(i, { reason: v })} />
                          </Field>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="order-last justify-self-start sm:order-none sm:size-8 sm:px-0"
                            aria-label="Remove deduction"
                            onClick={() => patch(i, { deducting: false, ded: "", note: "", reason: "commission" })}
                          >
                            <X /> <span className="sm:hidden">Remove deduction</span>
                          </Button>
                          {r.reason === "other" && (
                            <Field label="Reason for the deduction" htmlFor={`note-${r.lr.id}`} className="sm:col-span-3">
                              <Input
                                id={`note-${r.lr.id}`}
                                className="bg-card"
                                placeholder="e.g. Late delivery, shortage of 2 bags…"
                                value={r.note}
                                aria-invalid={showErrors && !r.note.trim() && ded > 0}
                                onChange={(e) => patch(i, { note: e.target.value })}
                              />
                            </Field>
                          )}
                        </div>
                      )}

                      {err ? (
                        <p className="text-xs font-medium text-destructive">{err}</p>
                      ) : (
                        rowLeft > 0 && <p className="text-xs text-muted-foreground">{money(rowLeft)} will still be due on this trip</p>
                      )}
                    </div>
                  )}
                </li>
              )
            })}
          </ul>

          <div className="grid grid-cols-3 gap-2 text-sm">
            <div className="rounded-xl bg-tint-mint px-3 py-2">
              <p className="text-xs text-foreground/60">Paying now</p>
              <p className="font-bold tabular-nums">{money(payTotal)}</p>
            </div>
            <div className="rounded-xl bg-tint-rose px-3 py-2">
              <p className="text-xs text-foreground/60">Deducted</p>
              <p className="font-bold tabular-nums">{money(dedTotal)}</p>
            </div>
            <div className="rounded-xl bg-tint-sky px-3 py-2">
              <p className="text-xs text-foreground/60">Still due</p>
              <p className={cn("font-bold tabular-nums", left > 0 && "text-destructive")}>{money(left)}</p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Date" htmlFor="settle-date">
              <Input id="settle-date" type="date" value={day} onChange={(e) => setDay(e.target.value)} />
            </Field>
            <Field label="Note (optional)" htmlFor="settle-note">
              <Input id="settle-note" placeholder="UPI ref, cash, cheque no…" value={note} onChange={(e) => setNote(e.target.value)} />
            </Field>
          </div>
          {formError && <p className="text-sm font-medium text-destructive">{formError}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit">{payTotal > 0 ? `Pay ${money(payTotal)}` : "Save deduction"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
