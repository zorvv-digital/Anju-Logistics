import type { Db, Lr } from "@/domain/types"

/** A plain booking: ₹90,000 bill, ₹85,000 freight, nothing paid yet. Override what a test cares about. */
export const makeLr = (over: Partial<Lr> = {}): Lr => ({
  id: "lr-x",
  company: "logistics",
  lrNo: 1,
  date: "2026-09-17",
  consignorId: "p1",
  consigneeId: "p2",
  from: "Vadodara",
  to: "Cochin",
  material: "Fishing net",
  billTo: "consignee",
  billToPartyId: null,
  billAmount: 90000,
  discount: 0,
  payMode: "tbb",
  receipts: [],
  truckId: "t1",
  driverId: null,
  freight: 85000,
  ownerPayments: [],
  includedIn: null,
  status: "booked",
  loadedOn: null,
  deliveredOn: null,
  remarks: null,
  locations: [],
  ...over,
})

export const payment = (id: string, amount: number, date = "2026-09-18") => ({ id, date, amount, note: null })

export const GOOD_GST = "32ALIPP8511G1Z6"
export const OTHER_GST = "24COOPB8522C1Z8"

/**
 * A small, complete set of data.
 * Najeeb (o1) is owed ₹2,000 in each company; Kareem (o2) is owed ₹30,000.
 */
export const makeDb = (): Db => ({
  parties: [
    { id: "p1", name: "Alpha Traders", gst: GOOD_GST, address: "Main Road", phone: null },
    { id: "p2", name: "Beta Nets", gst: null, address: null, phone: null },
    { id: "p3", name: "Gamma Steel", gst: "BADGST", address: null, phone: null },
    { id: "p4", name: "Delta Doors", gst: OTHER_GST, address: null, phone: null },
    { id: "p5", name: "Epsilon Foods", gst: null, address: null, phone: null },
    { id: "p6", name: "Zeta Ropes", gst: null, address: null, phone: null },
    { id: "p7", name: "Omega Pipes", gst: null, address: null, phone: null },
  ],
  owners: [
    { id: "o1", name: "Najeeb", pan: "ABCDE1234F", phone: "9544800756" },
    { id: "o2", name: "Kareem", pan: null, phone: null },
  ],
  trucks: [
    { id: "t1", number: "KL 49-H 9086", ownerId: "o1" },
    { id: "t2", number: "KL10AB1234", ownerId: "o1" },
    { id: "t3", number: "GJ05CD7777", ownerId: "o2" },
  ],
  drivers: [
    { id: "d1", name: "Latheesh", phone: "9037002412" },
    { id: "d2", name: "Vipin", phone: null },
  ],
  places: [
    { id: "pl1", name: "Vadodara" },
    { id: "pl2", name: "Cochin" },
    { id: "pl3", name: "Kondotty" },
  ],
  lrs: [
    makeLr({
      id: "b1", lrNo: 889, date: "2026-09-17", status: "in_transit", loadedOn: "2026-09-18",
      receipts: [payment("r1", 50000)], ownerPayments: [payment("op1", 83000)],
    }),
    makeLr({
      id: "b2", company: "roadways", lrNo: 3001, date: "2026-10-05", consignorId: "p3", consigneeId: "p4", to: "Kondotty",
      material: "Steel pipes", billAmount: 60000, truckId: "t2", freight: 50000, ownerPayments: [payment("op2", 48000)],
    }),
    makeLr({
      id: "b3", lrNo: 890, date: "2026-10-10", consignorId: "p2", consigneeId: "p3", payMode: "topay", material: "Doors",
      billAmount: 30000, freight: 28000, truckId: "t3", driverId: "d1", status: "delivered", loadedOn: "2026-10-10", deliveredOn: "2026-10-14",
    }),
    makeLr({
      id: "b4", lrNo: 891, date: "2026-11-02", consigneeId: "p4", billTo: "other", billToPartyId: "p5", billAmount: 40000,
      receipts: [payment("r4", 40000)], freight: 30000, truckId: "t3", status: "delivered", loadedOn: "2026-11-02", deliveredOn: "2026-11-06",
    }),
  ],
})
