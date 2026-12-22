import type {
  BookingInput, Db, Driver, Lr, LrStatus, MasterKind, NewPayment, Owner, OwnerDeduction, Party, PaymentSide, Session, SettlementInput, Truck,
} from "@/domain/types"

export type NewMaster<K extends MasterKind> = Omit<Db[K][number], "id">
export type Login = Pick<Session, "role" | "userName">

/**
 * Everything the app asks of its backend. One function per user action, and each one is a single
 * transaction: it either saves completely or not at all. The answer holds the records as saved,
 * with the ids, dates and balances the backend decided.
 */
export interface Api {
  load: () => Promise<{ data: Db; session: Session }>

  /** Also saves a new billing GST to the party. `party` is null when the party did not change. */
  /** Also returns the party, truck, owner and driver when the booking changed their details */
  saveBooking: (input: BookingInput) => Promise<{ booking: Lr; party: Party | null; truck: Truck | null; owner: Owner | null; driver: Driver | null }>
  addPayment: (lrId: string, side: PaymentSide, payment: NewPayment) => Promise<Lr>
  removePayment: (lrId: string, side: PaymentSide, paymentId: string) => Promise<Lr>
  removeDeduction: (lrId: string, deductionId: string) => Promise<Lr>
  /** Put a removed deduction back (undo) */
  restoreDeduction: (lrId: string, deduction: OwnerDeduction) => Promise<Lr>
  setStatus: (lrId: string, status: LrStatus) => Promise<Lr>
  addLocation: (lrId: string, place: string) => Promise<Lr>
  /** Pay an owner across several trips. Returns the trips that changed. */
  settleOwner: (input: SettlementInput) => Promise<Lr[]>

  addMaster: <K extends MasterKind>(kind: K, item: NewMaster<K>) => Promise<Db[K][number]>

  /** null when the username or PIN is wrong */
  login: (username: string, pin: string) => Promise<Login | null>
  logout: () => Promise<void>
  savePreferences: (patch: Partial<Pick<Session, "company" | "recent">>) => Promise<void>

  /** Demo only: throw away every change and bring the demo data back */
  resetDemo: () => Promise<Db>
}
