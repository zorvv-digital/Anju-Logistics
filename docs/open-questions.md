---
title: Open questions
decision: open
updated: 2026-12-22
---

# Open questions

> Up: [Start here](README.md) · Related: [Features](product/features/README.md), [Decisions](decisions/README.md), [Client messages](research/client-messages/README.md), [Docs conventions](process/docs-conventions.md#when-the-client-answers)

All of these are for the logistics team. Akshaj asks the client. Numbers are never reused. Each question has an `[OPEN Qn]` tag in the docs it affects, and the text there says what we assume for now. When an answer comes in, follow [these steps](process/docs-conventions.md#when-the-client-answers).

Numbering note: a draft made on 2026-12-19, before Akshaj's Q21 to Q24 were merged, used Q21 to Q28 for other questions. Those were renumbered to Q25 to Q30 below. Two of them were dropped: proof of delivery (now Q23) and extra charges after delivery (answered by Q17).

## Ask first: these change the design

**Q4. What happens to an LR's bill when the LR is cancelled, and who may cancel an LR?**
- Known (client, 2026-12-18): an LR can be cancelled only before the truck leaves. Cancelling either reuses the number for the next LR, or keeps the LR as CANCELLED with its number skipped. An LR can move to another truck before or after loading.
- Still open: what happens to its bill, and who may cancel.
- Affects: [cancelling](product/features/lr/numbers-and-cancelling.md#cancelling), bill cancelling and permissions.
- Assumed for now: the bill is cancelled first.

**Q14. Which old records should move into the new app, and will they still upload Excel files after that?**
- Affects: data import and opening balances.
- Assumed for now: all Excel records move once, including pending amounts. Regular Excel upload has no assumption.
- Akshaj (2026-12-16): will answer this later.

**Q22. When does the truck number go on the LR, and how should the app do it?**
- Known (client, 2026-12-16 and 2026-12-18): they first issue a blank LR with the truck number. They fill in the rest after the goods bill arrives, then print it. If that truck leaves, the same LR number gets another truck ([16 Dec](research/client-messages/2026-12-16-whatsapp.md), [18 Dec](research/client-messages/2026-12-18-whatsapp.md)).
- Still open: whether the app follows the same order. Today's plan has the truck assigned later, on a separate page ([0002](decisions/0002-separate-steps.md)).
- Affects: the order of steps 2 and 3, the [LR](product/features/lr/README.md) form and [trips](product/features/trips.md).
- Assumed for now: the plan as written. Godown creates the LR, then assigns it to a truck on a separate page.

**Q25. Who chooses the billing party and the payment type (TBB, Paid or To pay), and when: the godown on the LR, or the accountant on the bill?**
- Known (Ashwin, 2026-12-19): the payer is either the consignor or the consignee. The two parties decide which between themselves; Anju does not decide it.
- Known (Ashwin, 2026-12-19): it is typed in by hand, like all money details.
- Still open: who enters it in the app.
- Affects: [LRs](product/features/lr/README.md), [bills](product/features/bills.md) and what the printed LR shows.

**Q27. Who enters the truck's freight for a trip, and when: when the godown assigns the truck, before it leaves, or later?**
- Affects: [trips](product/features/trips.md), [payments](product/features/payments.md) and profit. The godown assigns trucks but sees no money.
- Assumed for now: the accountant or admin enters it on the trip after the godown assigns the truck.

## Smaller questions

**Q23. What does recording the proof of delivery (POD) mean?** For example, a photo of the signed LR, or only marking the LR as delivered.
- Affects: the delivery screen, and file storage on free hosting.
- Assumed for now: marking the LR as delivered, with a date.

**Q24. For a To-pay LR, is a bill still made, and who records the amount the driver collected?**
- Affects: bills, the truck owner's balance and profit.
- Assumed for now: the accountant enters the To-pay amount. It counts as collected from the party and as paid to the truck owner.

**Q26. "Paid" means paid at booking. Who takes that money and records it, when the godown sees no money?**
- Affects: [payments](product/features/payments.md) and the godown's screens.
- Assumed for now: the accountant records it as a payment against the bill, like any other.

**Q28. The client's note says the accountant must not see "how much they received this month". The accountant enters every payment. Can they see each payment and balance, as long as there are no monthly totals or profit?**
- Affects: what the accountant's screens show ([users](product/users.md)).
- Assumed for now: yes. They see individual bills, payments and balances, but no totals or profit.

**Q29. Should each LR record which godown made it?**
- Affects: [LRs](product/features/lr/README.md) and reports. Every godown user sees all LRs (Q19).
- Assumed for now: no.

**Q30. Should the LR record its insurance details** (insured or not, company, policy no, amount), which are on the printed form?
- Affects: the [LR](product/features/lr/README.md) form and print.
- Assumed for now: as in the prototype, which always prints "not insured" and stores nothing.

**Q31. How should the accountant's signature go on the bill?** The client asked (2026-12-18) whether it can be a digital signature "or any other way". The team should suggest options first, for example a picture of the signature printed on the PDF, a certified digital signature, or a "computer generated, no signature needed" line.
- Affects: the [bill](product/features/bills.md) PDF.
- Assumed for now: nothing.

## From the client's messages (2026-12-16 and 2026-12-18)

**Q32. The client says the godown users only issue blank LRs, fill and print LRs, enter truck details and make loading memos. Akshaj's Q9 answer also has them update trip and LR status and proof of delivery. Which is right?**
- Affects: [users](product/users.md) and permissions.
- Assumed for now: both. They also update status and proof of delivery, as in Q9.

**Q33. In the 0:50 voice note the client mentions "multiple users" and "a link" that gives anyone access. What did they mean?**
- Affects: logins and [users](product/users.md). See the [raw note](research/client-messages/2026-12-16-whatsapp.md).
- Assumed for now: nothing. Each person has their own login (Q19).

**Q34. How is the brokerage commission earned and recorded?** From whom, how much, and is it part of a company's profit?
- Affects: [brokerage](product/features/brokerage.md) and [profit](product/features/profit.md).
- Assumed for now: nothing.

**Q35. How are loading memos numbered?** Their own series, per company, or shared?
- Affects: [brokerage](product/features/brokerage.md). The sample memo is No. 522.
- Assumed for now: one series of its own, continuing from their last number.

**Q36. The godown users make loading memos, but see no money. Who sees and enters the rate and advance on a memo?**
- Affects: [brokerage](product/features/brokerage.md) and [users](product/users.md).
- Assumed for now: nothing.

**Q37. Can the godown users see and filter the truck list, or only the owner?** The client said "the report generator is only for us".
- Affects: [truck master](product/features/trucks.md).
- Assumed for now: the godown can add and look up trucks, and only the admin gets the filtered report.

**Q38. Who sees the inactive client notice, and after how long?** The text says "more than a month", the voice note says "one to two months".
- Affects: [inactive clients](product/features/inactive-clients.md).
- Assumed for now: the admin only, after one month with no booking.

**Q39. What should the app print: all 4 LR copies (consignee, consignor, driver, accounts), or only the consignee copy?** Today 90 to 95% of the time only the consignee copy is filled and sent on WhatsApp.
- Affects: [LR printing](product/features/lr/printing.md).
- Assumed for now: one PDF of the consignee copy, with the terms on page 2, and the other copies printed only when asked.

**Q40. Do amounts (rate, freight) ever go on the LR? If yes, does the accountant fill them in after the godown's part?**
- Known: the printed LR form has rate and freight boxes. Godown sees no money. In the client's sample, the LR sent with bill 1010 still has these boxes empty, so there the amount is only on the bill ([LR format](research/lr-and-invoice-format.md)).
- Still open: whether that is always so. Raised by Ashwin, 2026-12-19.
- Affects: the [LR print](product/features/lr/printing.md), who can edit an LR, and [0014](decisions/0014-no-amounts-on-godown-lr.md).

**Q41. When goods are damaged, does the damage need to show on any of the 4 LR copies (for example the accounts copy), or only in the app against the lorry owner's payment?**
- Known: damage is cut from the lorry owner's payment, never from the party's bill (Q7). Raised by Ashwin, 2026-12-19.
- Affects: [printing](product/features/lr/printing.md) and [payments](product/features/payments.md).

**Q42. When is the bill sent, and to whom: to the consignor and consignee straight away, only to whoever pays, or only after delivery and any damage report?**
- Raised by Ashwin, 2026-12-19.
- Affects: [bills](product/features/bills.md).

**Q43. LR boxes we don't understand yet** (from the 4 copies of LR 451, read 2026-12-19, see [LR format](research/lr-and-invoice-format.md#the-4-copies-photos-ashwin-2026-12-19)):
1. ~~Pre-printed pad numbers~~ Answered (Ashwin, 2026-12-19): ignore the paper pads. The app numbers LRs by its own rules.
2. "Delivery at": what goes here (door delivery, a godown)? Who fills it?
3. "Code No.": what is it?
4. "Person liable for paying service tax" (consignor / consignee / transporter): still used? Who ticks it?
5. Insurance box: ever filled? By whom? (see Q30)
6. "S.T. Charges 100" is printed, but the client said only freight is charged (Q17). Is the 100 charged?
7. Rate, freight, service tax, grand total: filled on the LR or left empty? (see Q40)
8. "Value": the goods' value from the goods bill? Needed?
9. Weight: actual or charged weight?
10. From / To: city only, or full address?
11. Booking clerk signature: who signs, and does the app need it?
12. Remarks: what is usually written?
- Affects: the [LR](product/features/lr/README.md) form and [printing](product/features/lr/printing.md).

## From Anju Roadways Gujarat's sheet (2026-12-22)

**Q44. What goes on Anju Roadways Gujarat's invoice and LR: its address, GSTIN, PAN, bank account and logo?**
- Known: the prototype prints the Anju Logistics address, contact and bank details on all three companies' invoices. Anju Roadways' GSTIN and PAN are not known either.
- Affects: the invoice and LR print for each company.
- Assumed for now: the same address, contact and bank details as the others, with the company's own name and no GSTIN or PAN.

**Q45. In Anju Roadways Gujarat's sheet, the column after Paid is called "Balance/Commission". Is that amount still owed to the truck owner, or commission the company kept?**
- Affects: what is owed to truck owners, and [profit](product/features/profit.md).
- Assumed for now: still owed to the truck owner, as in the other two sheets.

## Answered

Kept here with their numbers, so older messages that mention them still make sense. The answers are written into the docs they affect. The client's own words are in [client messages](research/client-messages/README.md).

| Q | Question | Answer | By |
|---|---|---|---|
| Q1 | Does a truck deliver at several stops, or only at one final place? | Several stops. A truck can unload at different places on the way | Akshaj, 2026-12-16 |
| Q2 | On a truck carrying both companies' LRs, how is the freight split between the two companies' profit? | The freight is one amount for the whole truck, settled together with the owner (Akshaj). It is split between the companies by weight, using the weight on each company's LRs | Akshaj, 2026-12-16; client, 2026-12-18 |
| Q3 | Can one bill cover several LRs? Which number does the bill get? | Yes. Its number joins the LR numbers it covers, for example "884/885", "if possible". A bill for one LR has that LR's number ([0015](decisions/0015-bill-number-is-lr-number.md)) | client, 2026-12-18 |
| Q5 | In "To pay", the receiver pays the driver directly. How does that work with several receivers? | The driver keeps the money, and it comes off the trip's total freight. Example: freight 1,00,000 with a To-pay delivery of 30,000 leaves 70,000 for the truck owner, paid after every delivery on the truck. The bill side is Q24 | client, 2026-12-18 |
| Q6 | Should the accountant see and handle truck freight? | Yes. The accountant sees the freight and pays truck owners | Akshaj, 2026-12-16 |
| Q7 | Who records damage, and is it always deducted from the truck owner? Can the customer's bill be reduced too? | Both the accountant and the admin record it. It comes off the truck owner's payment only | Akshaj, 2026-12-16 |
| Q8 | Should cancelled LRs stay visible somewhere, or disappear from the screen? | Visible to everyone, but without the LR number, because the number is reused by the next LR. The client later added a second kind of cancelling that keeps the number (Q4) | Akshaj, 2026-12-16 |
| Q9 | Who marks the truck as left, each LR as delivered, and the trip as completed? | The godown team, the office team that enters LR details. They also update the proof of delivery (Q23). See also Q32 | client, 2026-12-18 |
| Q10 | Who sends the location link to the driver, and should it be automatic? | Staff send it by hand on WhatsApp. It is not automatic ([0016](decisions/0016-location-link-by-hand.md)) | Ashwin and client, 2026-12-18/19 |
| Q11 | After a bill is made, should a button open WhatsApp with the bill link? | No link. The party gets the bill as a PDF file. How it is sent is for the team to decide | client, 2026-12-18 |
| Q12 | Can one LR's goods be split across two trucks? | No. One LR always goes on one truck | Akshaj, 2026-12-16 |
| Q13 | Do LR and bill numbers restart every financial year? What number should each start from? | No restart. Last used LR numbers: Anju Logistics 1050, Anju Roadways 3195, Anju Roadways Gujarat 120 (see Q21) | client, 2026-12-18 |
| Q15 | Who can add or edit records, and until when? | As suggested. Godown can edit an LR until it is billed, and can add trucks, owners and drivers while assigning. After billing, only the accountant or admin can edit. They also correct payments. Every change is kept in a history | client, 2026-12-18 |
| Q16 | Can one payment from a party cover several bills? Should TDS be recorded separately from discount? | The accountant marks by hand which bills a payment covers. Amounts taken off a bill get a reason from a list (TDS, Discount, Others), and Others needs a note | Akshaj, 2026-12-16 |
| Q17 | Does a bill have charges other than freight? | No, only freight | client, 2026-12-18 |
| Q18 | If the phone's GPS does not work, can the driver type the place instead? | No. The location link uses only the phone's GPS. GPS needs the driver to allow location access, and may need a map service to show place names | Akshaj, 2026-12-16 |
| Q19 | Does each person get their own login? | Yes. 1 owner, 1 accountant and 2 godown staff, each with their own login. There is more than one godown, and everyone sees each other's LRs | Akshaj, 2026-12-16 |
| Q21 | What is Anju Roadways Gujarat? | A third company. There were 2 companies and now there are 3, each with its own LR numbers | Ashwin, 2026-12-19 |
| Q20 | Where will the app be hosted, and what is the monthly budget? | On free services, as it is a very basic app. The exact services and database are not chosen yet | Ashwin, 2026-12-16 |
