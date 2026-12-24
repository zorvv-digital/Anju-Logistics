---
title: What their real records show
decision: open
updated: 2026-12-22
---

# What their real records show

> Up: [Research](README.md) · Related: [Open questions](../open-questions.md), [Client files](client-files.md), [Client requests](../product/client-requests.md)

Observations from the sample PDF and the first rows of each Excel sheet, not confirmed rules.

- **The invoice uses the LR's number, but is made later.** LR 1010 is dated 14 Nov 2026 and invoice 1010 is dated 20 Nov 2026. This fits the new flow, where billing is a separate step.
- **One truck already carries several LRs.** Some rows have "Incl in LR#881" instead of a freight amount, so one LR holds the freight for the others. Trips replace this workaround.
- **One bill already covers several LRs.** Some rows have "Incl in LR#884" or "Incl in LR#3123" as the billing amount. See Q3.
- **The same truck appears in both companies' sheets** with dates two days apart, which hints at shared trips. See Q2.
- **"TOPAY" is written in the truck owner's Paid column**, with no balance left to pay. See Q5.
- **Discount and TDS share one column.** Q16 has since settled how they are recorded.
- **No GST is added on the invoice.** It says tax is payable by the recipient at 5% under reverse charge.
- **The number series are separate:** the sampled rows are in the 880s for Logistics and the 3120s for Roadways. See Q13.
- **The rate is on the invoice, not the LR.** On the sample, the LR's rate and freight boxes are empty.

## Excel columns

`Book1.xlsx` has one sheet per company: LOGISTICS (about 25 rows) and ROADWAYS (about 13 rows), with one row per LR. Columns:

Date, LR No, consignor name, consignee name, place from, place to, material description, invoice (bill) no, billing party, billing party GST no, billing amount, receipts, discount / TDS, billing balance, vehicle no, freight, paid, balance, owner/broker name, owner/broker number, driver name, driver no, owner/broker PAN, status.

- The ROADWAYS sheet also has a **Trip No** column at the front. The LOGISTICS sheet does not.
- Freight, paid and balance to the truck owner are kept on each LR row today.
- Status is free text, such as "Delivered on 21Sep".
- Places are written in different ways, such as "AMD" for Ahmedabad.

## Anju Roadways Gujarat sheet

Akshaj shared a second `Book1.xlsx` on 2026-12-22, with one sheet of Anju Roadways Gujarat's records: 7 LRs, numbers 111 to 117, from October and November 2026. They are in the prototype's demo data, imported the way the other two sheets were. It is not in `docs/client/` yet.

Its columns are like the ROADWAYS sheet, with these differences:
- **TDS** has its own column, where the others have "Discount / TDS".
- The truck owner's balance column is called **"Balance/Commission"**. See Q45.
- There are no columns for the owner's phone, driver name, driver phone or owner PAN. The PAN and driver are sometimes written inside the owner column, for example "NAME (PAN# ...)" or "NAME (driver NAME)".
- One owner, Daniyal Antony, appears in the ROADWAYS sheet as "GO LOGISTICS. DANIYAL ANTONY", so the import treats them as the same owner.
- Most of its billing parties are in Gujarat (GST starting 24) or Kerala (32). Its goods go from around Vadodara to Kerala, as with the other companies.
