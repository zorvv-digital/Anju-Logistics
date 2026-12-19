---
title: Creating the LR
decision: mixed
dev: not-started
updated: 2026-12-19
---

# Creating the LR

> Up: [LRs](README.md) · Related: [Numbers and cancelling](numbers-and-cancelling.md), [Trips](../trips.md), [Users](../../users.md)

## Enquiry

`[CONFIRMED]` The consignor or consignee contacts the logistics team. The team collects the details (from, to, goods and so on) and passes them to the godown team.

## How the client does it today

`[CONFIRMED]` Two steps, both by the godown team ([16 Dec](../../../research/client-messages/2026-12-16-whatsapp.md), [18 Dec](../../../research/client-messages/2026-12-18-whatsapp.md)):
1. Issue a **blank LR** with only its number and the truck number. The truck's details go into the [truck master](../trucks.md) at the same time.
2. When the goods bill (the customer's invoice for the goods) arrives, fill in the rest of the LR and print it.

## In the app

- `[OPEN Q22]` For now the plan keeps the truck off the LR: godown creates the LR, then assigns it to a truck's trip on a separate page ([0002](../../../decisions/0002-separate-steps.md)). The client's way above puts the truck on first. Which order the app uses is not decided.
- `[CONFIRMED]` The LR has the sender, the receiver, their addresses, and the other shipment details already in the prototype. It has no payment details.
- `[CONFIRMED]` Godown can edit the LR until it is billed. After that only the accountant or admin can, and every change is kept in a history (Q15).
- `[OPEN Q40]` Whether the LR ever carries rate and freight, and who fills them ([printing](printing.md)).
- `[OPEN Q25]` The godown picks the billing party and the payment type (TBB, Paid or To pay) on the LR.
- `[OPEN Q29]` The LR does not record which godown made it.
- `[OPEN Q30]` Insurance details are not stored. The print shows "not insured", as in the prototype.
