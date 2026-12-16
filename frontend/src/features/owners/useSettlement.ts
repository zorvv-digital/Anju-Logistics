import { useState } from "react"
import { toast } from "sonner"
import type { OwnerDue } from "@/domain/ownerDues"
import { changeTrip, fullPayment, settleLines, settlementTotals, spreadTotal, startSettlement, tripError, type SettleTrip } from "@/domain/settlement"
import { today } from "@/lib/dates"
import { money } from "@/lib/format"
import { settleOwner } from "@/services/owners"

/** Everything behind the pay dialog: the trips as typed, what is wrong, and saving. */
export function useSettlement(due: OwnerDue, onSaved: () => void) {
  const [trips, setTrips] = useState(() => startSettlement(due.lrs))
  const [total, setTotal] = useState(String(due.due))
  const [date, setDate] = useState(today())
  const [note, setNote] = useState("")
  /** The one trip opened for editing */
  const [openId, setOpenId] = useState<string | null>(null)
  const [showErrors, setShowErrors] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const totals = settlementTotals(trips)

  /** Typing a total re-spreads it over the trips, oldest first */
  const changeTotal = (typed: string) => {
    setTotal(typed)
    setFormError(null)
    const amount = Number(typed)
    if (typed.trim() !== "" && amount >= 0) setTrips((ts) => spreadTotal(ts, amount))
  }

  /** Change one trip; the total follows the trips */
  const change = (lrId: string, patch: Partial<SettleTrip>) => {
    setFormError(null)
    const next = changeTrip(trips, lrId, patch)
    setTrips(next)
    setTotal(String(settlementTotals(next).paying))
  }

  const save = async () => {
    setShowErrors(true)
    const wrong = trips.find(tripError)
    if (wrong) {
      setOpenId(wrong.lr.id) // open the trip that needs fixing
      return setFormError("Fix the highlighted trip")
    }
    const { paying, deducted, left } = totals
    if (paying + deducted <= 0) return setFormError("Enter an amount to pay or a deduction")
    if (!date) return setFormError("Pick a date")
    await settleOwner({ date, note: note.trim() || (left > 0 ? "Part payment" : "Weekly settlement"), lines: settleLines(trips) })
    const done = [
      paying > 0 && `${money(paying)} paid to ${due.owner?.name ?? "owner"}`,
      deducted > 0 && `${money(deducted)} deducted`,
      left > 0 && `${money(left)} still due`,
    ]
    toast.success(done.filter(Boolean).join(" · "))
    onSaved()
  }

  return {
    trips, total, totals, date, note, openId, showErrors, formError, change, changeTotal, setDate, setNote, save,
    payInFull: () => changeTotal(String(fullPayment(trips))),
    toggle: (lrId: string) => setOpenId(openId === lrId ? null : lrId),
  }
}
