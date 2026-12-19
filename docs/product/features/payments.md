---
title: Payments
decision: mixed
dev: not-started
updated: 2026-12-19
---

# Payments

> Up: [Features](README.md) · Related: [Bills](bills.md), [Trips](trips.md), [Profit](profit.md)

## From the party

- `[CONFIRMED]` Collect the bill amount. Part payments work as in the prototype.
- `[CONFIRMED]` When a party pays, the accountant enters the payment and marks by hand which bills it covers (Q16).
- `[CONFIRMED]` Amounts taken off a party's bill are recorded with a reason picked from a list: TDS, Discount or Others. Others needs a note giving the reason (Q16).
- `[OPEN Q26]` Money for a "Paid" LR, taken at booking, is recorded by the accountant as a payment against its bill.
- `[CONFIRMED]` "To pay" LRs: the receiver pays the driver directly, and the driver keeps the money. It comes off the trip's freight. Example: trip freight 1,00,000 with one To-pay delivery of 30,000 leaves 70,000 to pay the truck owner, once every LR on the truck is delivered (Q5).
- `[OPEN Q24]` Whether a To-pay LR still gets a bill, and who records the amount the driver collected. For now: the accountant enters it, and it counts as collected from the party and as paid to the truck owner.

## To the truck owner

- `[CONFIRMED]` Pay the trip's freight. Advances, part payments and deductions are recorded on the trip, not on the LR.
- `[CONFIRMED]` Truck owners are paid out of the money collected from parties. A truck's trips are added up and paid together, mostly at the end of the week, but there is no fixed day (Ashwin, 2026-12-19).
- `[CONFIRMED]` Profit is the money from parties minus what is paid to truck owners (Ashwin, 2026-12-19).
- `[CONFIRMED]` An owner with several lorries gets one combined payment, with the detail behind it: which trip of which truck earned how much (Ashwin, 2026-12-19).
- Prototype today: each LR keeps a list of owner payments (date, amount, note). An advance is just one of these with the note "Advance"; there is no separate advance option.
- `[CONFIRMED]` Accountant and admin both handle freight (Q6, [0007](../../decisions/0007-freight-access.md)).
- `[CONFIRMED]` What is owed to a truck owner shows as one amount across both companies ([client requests](../client-requests.md)).

## Damage and other deductions

- `[CONFIRMED]` Damage, commission and other deductions are taken off the truck owner's payment, as in the prototype. Damage is never taken off the customer's bill (Q7).
- `[CONFIRMED]` The accountant or admin records them (Q7).
