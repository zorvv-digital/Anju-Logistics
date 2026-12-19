---
title: Users
decision: confirmed
updated: 2026-12-19
---

# Users

> Up: [Product](README.md) · Related: [0001 three users](../decisions/0001-three-users.md), [Features](features/README.md)

| User | What they do | Money they see |
|---|---|---|
| **Admin** (company owner) | Everything | Everything, including profit and totals |
| **Accountant** | Makes bills, collects from parties, pays truck owners | Bill amounts and balances, and truck freight. Never profit or overall totals |
| **Godown team** | Creates LRs, assigns them to trucks, prints LRs, enters truck details, makes loading memos, updates trip and LR status and proof of delivery. Nothing else | None. The LR they print shows no amounts `[PROPOSED]` ([0014](../decisions/0014-no-amounts-on-godown-lr.md)) |

- `[CONFIRMED]` Expected users: 1 admin, 1 accountant and 2 godown staff (Q19).
- `[CONFIRMED]` There is more than one godown, and every godown user sees all LRs, whichever godown made them.
- `[CONFIRMED]` Each person has their own login, created by the admin.
- `[CONFIRMED]` The accountant sees and handles truck freight (Q6). With bills and freight they could work out profit, but profit and totals are not shown to them.
- `[CONFIRMED]` The godown users start with only this access. The owner gives them more later, depending on how they work, so access per person must be adjustable (client, 2026-12-16, [raw](../research/client-messages/2026-12-16-whatsapp.md)).
- `[OPEN Q32]` The client's list of godown work leaves out status and proof of delivery, which Q9 gives them.
- `[OPEN Q33]` A remark about "multiple users" and "a link".
- `[OPEN Q36, Q37]` Whether the godown sees the money on a loading memo, and the truck report.
- `[OPEN Q28]` The accountant sees each bill, payment and balance, but no monthly totals.
- `[CONFIRMED]` Godown can edit an LR until it is billed, and can add trucks, owners and drivers. After billing, only the accountant or admin can edit, and they also correct payments. Every change is kept in a history (Q15).
