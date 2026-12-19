---
title: Bills
decision: mixed
dev: not-started
updated: 2026-12-19
---

# Bills

> Up: [Features](README.md) · Related: [Trips](trips.md), [Payments](payments.md), [Voice message](../../research/voice-message.md)

- `[CONFIRMED]` An LR appears in the accountant's pending bills as soon as it is assigned to a truck ([0006](../../decisions/0006-pending-bill-on-assign.md)).
- `[CONFIRMED]` The accountant enters one amount per LR and makes the bill. A bill has no charges other than freight (Q17).
- `[CONFIRMED]` Rates and amounts are typed in by hand each time. They change from load to load; there is no rate list and nothing is worked out automatically (Ashwin, 2026-12-19).
- `[CONFIRMED]` They can print or download the bill and the LR.
- `[CONFIRMED]` The bill is sent to the party together with its LR, not alone. Page 1 is the invoice and page 2 is the LR, as in the client's sample PDF ([voice message](../../research/voice-message.md)). The prototype already prints both together.
- `[OPEN Q25]` The accountant can change the billing party when making the bill.
- `[CONFIRMED]` A bill for one LR has the same number as the LR ([0015](../../decisions/0015-bill-number-is-lr-number.md)).
- `[CONFIRMED]` One bill can cover several LRs. Its number joins their LR numbers, for example "884/885". The client asked for this "if possible" (Q3).
- `[CONFIRMED]` The party gets the bill as a PDF file, not a link (Q11). How it is sent is for the team to decide: a WhatsApp link cannot carry a file, a phone's share button can attach the PDF, and sending it automatically needs the paid WhatsApp Business API.
- `[OPEN Q31]` How the accountant's signature goes on the bill.
- `[OPEN Q24]` Whether a To-pay LR still gets a bill.
- Observed, not confirmed: no GST is added on the client's invoices today. They say tax is payable by the recipient under reverse charge ([client records](../../research/client-records.md)).
