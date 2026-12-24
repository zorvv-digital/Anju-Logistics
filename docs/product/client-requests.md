---
title: What the client asked for
decision: confirmed
updated: 2026-12-19
---

# What the client asked for

> Up: [Product](README.md) · Related: [Client files](../research/client-files.md), [Features](features/README.md)

From their handwritten notes (`Plans and details 1` to `3` in `docs/client/`). Where [features/](features/README.md) say something different, they are newer and win.

- Profit and expenses are kept separately for the two companies, but what is owed to a truck owner shows as one amount across both. (Written when there were two companies. There are now three, Q21.)
- A dashboard shows how much customers still owe, and how much is owed to truck owners.
- Upload an Excel file to update records, see the records in an Excel-style view, and download them as Excel (see Q14).
- Show profit, overall amount and freight given.
- The accountant must not see the month's receipts or profit, but can see billing amount, freight and remaining amounts.
- The owner can see everything.
- Booking form: automatic date and numbers, dropdowns for parties, places and vehicles, and GST, truck owner and PAN filled in automatically.
- Invoice as a PDF download.
- A location link sent to the driver automatically every 3 to 5 hours. We send it by hand instead ([0016](../decisions/0016-location-link-by-hand.md)).
- The bill number stays the same as the LR number ([0015](../decisions/0015-bill-number-is-lr-number.md)).
- A truck master: truck details and owners, filterable, kept apart from LRs ([truck master](features/trucks.md), 2026-12-16 and 18).
- Loading memos for truck brokerage, under a "Transport" menu ([brokerage](features/brokerage.md), 2026-12-16).
- Limited access for the godown users at first, to be widened later ([users](users.md), 2026-12-16).
- A notice of clients with no booking for a month or more, optional ([inactive clients](features/inactive-clients.md), 2026-12-18).
- A way for the accountant to sign the bill, maybe digitally (Q31, 2026-12-18).
- Their messages in full: [client messages](../research/client-messages/README.md).

## The booking form they drew

Page 1 of the notes draws one form with every field. Most of it is now split across LRs, trips, bills and payments ([0002](../decisions/0002-separate-steps.md)). The same fields are the columns of their Excel ([client records](../research/client-records.md#excel-columns)).

| Field | Their note |
|---|---|
| Company | Switch between Logistics and Roadways. "Both separate companies" |
| Date | Automatic |
| LR No | Automatic |
| Consignor name, consignee name | Dropdown, from saved records |
| Place from, place to | Dropdown |
| Material description | Typed |
| Invoice no | Automatic |
| Billing party | Dropdown of the consignor and consignee |
| GST no | Filled in automatically |
| Billing amount, receipt, discount / TDS, billing balance | Money from the party |
| Vehicle no | Dropdown |
| Freight, paid amount, balance (automatic) | Money to the truck owner |
| Owner name, owner PAN | Filled in automatically from the vehicle |
| Driver name | Suggestions |
| Driver no | Given automatically if the driver name already exists |
| Status | |
| Description box | |
| Download PDF | Invoice generator |
| Location link | A link for automatic location fetch, sent automatically every 3 to 5 hours |

## Other notes

The notes list two logins, owner and accountant. The godown login was added later by Ashwin ([0001](../decisions/0001-three-users.md)).

In a voice message, the client also explained that a bill is always sent with its LR ([voice message](../research/voice-message.md)).
