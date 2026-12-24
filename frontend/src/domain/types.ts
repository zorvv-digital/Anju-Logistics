export type Company = "logistics" | "roadways" | "gujarat"
export type Role = "owner" | "accountant"
export type LrStatus = "booked" | "in_transit" | "delivered"
export type PayMode = "tbb" | "topay" | "paid"
/** "other": billed to a party that is neither the consignor nor the consignee (see Lr.billToPartyId) */
export type BillTo = "consignor" | "consignee" | "other"

export interface Party {
  id: string
  name: string
  gst: string | null
  address: string | null
  phone: string | null
}

export interface Owner {
  id: string
  name: string
  pan: string | null
  phone: string | null
}

export interface Truck {
  id: string
  number: string
  ownerId: string | null
  /** Number of tyres: 6, 10, 12 wheel and so on (absent on older records) */
  tyres?: number | null
  /** Body length in feet */
  feet?: number | null
  /** Passing (load) capacity in tonnes: 10, 12, 25, 30 MT and so on */
  passingMt?: number | null
  /** Home town, usually a district of Kerala */
  homeTown?: string | null
}

/** A truck's size and home town, as the booking form sends them. Empty means "keep what is on file". */
export type TruckSpec = Pick<Truck, "tyres" | "feet" | "passingMt" | "homeTown">

export interface Driver {
  id: string
  name: string
  phone: string | null
}

export interface Place {
  id: string
  name: string
}

export interface Payment {
  id: string
  date: string
  amount: number
  note: string | null
}

export type DeductionReason = "commission" | "damages" | "other"

/** Taken off what is owed to the truck owner for one trip (commission, damage to goods, …) */
export interface OwnerDeduction {
  id: string
  date: string
  amount: number
  reason: DeductionReason
  /** Required when reason is "other" */
  note: string | null
}

export interface LocationPing {
  id: string
  at: string
  place: string
}

export interface Lr {
  id: string
  company: Company
  lrNo: number
  date: string
  consignorId: string
  consigneeId: string
  from: string
  to: string
  material: string
  billTo: BillTo
  /** The billing party when billTo is "other" (absent on older records) */
  billToPartyId?: string | null
  billAmount: number
  discount: number
  payMode: PayMode
  receipts: Payment[]
  truckId: string | null
  driverId: string | null
  freight: number
  ownerPayments: Payment[]
  /** Deductions from the owner's freight (absent on older records) */
  ownerDeductions?: OwnerDeduction[]
  /** LR number this one was billed together with ("Incl in LR#") */
  includedIn: number | null
  status: LrStatus
  loadedOn: string | null
  deliveredOn: string | null
  remarks: string | null
  locations: LocationPing[]
}

export interface Db {
  parties: Party[]
  owners: Owner[]
  trucks: Truck[]
  drivers: Driver[]
  places: Place[]
  lrs: Lr[]
}

export type MasterKind = Exclude<keyof Db, "lrs">

/** Which side of the money a payment is on: from the billing party, or to the truck owner */
export type PaymentSide = "receipts" | "ownerPayments"
export type NewPayment = Omit<Payment, "id">

export interface Session {
  role: Role | null
  userName: string | null
  company: Company | "all"
  /** Ids picked most recently in each dropdown, newest first, shown at the top of the list */
  recent: Partial<Record<MasterKind, string[]>>
}

/** What the booking form sends when it is saved. Ids, status and history are not the form's business. */
export interface BookingInput
  extends Pick<
    Lr,
    | "company" | "lrNo" | "date" | "consignorId" | "consigneeId" | "from" | "to" | "material" | "billTo" | "billAmount"
    | "discount" | "payMode" | "truckId" | "driverId" | "freight" | "remarks"
  > {
  /** Set when editing */
  id?: string
  billToPartyId: string | null
  /** GST of the billing party, saved to that party if it is new */
  billingGst: string | null
  /** The truck's size and home town, saved to the truck when they change */
  truckSpec: TruckSpec | null
  /** Saved to the truck's owner and to the driver when they change */
  ownerPhone: string | null
  driverPhone: string | null
  /** Received from the party with this save, on top of earlier receipts */
  newReceipt: number
  /** Paid to the truck owner with this save, on top of earlier payments */
  newOwnerPayment: number
}

/** One trip's line when settling an owner: what is paid now, and an optional deduction. */
export interface SettleLine {
  lrId: string
  pay: number
  deduction?: { amount: number; reason: DeductionReason; note: string | null }
}

export interface SettlementInput {
  date: string
  note: string
  lines: SettleLine[]
}
