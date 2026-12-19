---
title: Glossary
decision: mixed
updated: 2026-12-19
---

# Glossary

> Up: [Product](README.md) · Related: [Users](users.md), [Features](features/README.md)

## The client's terms

| Term | Meaning |
|---|---|
| LR (lorry receipt), or G.C. No. | The document and number for one consignment. Both names mean the same number |
| Consignor / consignee | Sender / receiver of the goods |
| Billing party | Whoever pays the bill: the consignor, the consignee or someone else |
| Billing amount | What the customer pays Anju |
| Freight | In their Excel, what Anju pays the truck owner. On the printed LR, the same word means the customer's charge |
| TBB | To be billed: the customer pays Anju later |
| To pay | The receiver pays the driver directly on delivery |
| Paid | Paid at booking |
| Owner / broker | The person Anju pays for the truck. Not the same as the admin, who owns the company |
| Godown | The warehouse team. It may be written "god down" in messages |
| Goods bill | The customer's own invoice for the goods. The LR is filled in after it arrives |
| POD | Proof of delivery |
| Consignee copy | The first of the LR's 4 copies (consignee, consignor, driver, accounts). Usually the only one used |
| Loading memo | The paper Anju sends when it supplies a truck to another transport company, for commission |
| Truck master | Their name for the list of known trucks and their owners |

## Our terms

- `[CONFIRMED]` **LR:** one consignment, from one consignor to one consignee. It holds no truck and no payment details.
- `[PROPOSED]` **Trip:** one truck on one journey. The same truck can make many trips. A trip carries many LRs, from different consignors and consignees ([0013](../decisions/0013-trip.md)).
- `[CONFIRMED]` **Bill:** made by the accountant after the LR is assigned. It is separate from the LR.
- `[CONFIRMED]` **Companies:** Anju Logistics and Anju Roadways are separate, each with its own LR number series and its own profit. A third company, Anju Roadways Gujarat, was added in December 2026 (Q21).
