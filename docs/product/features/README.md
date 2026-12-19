# Features

> Up: [Product](../README.md) · Related: [Users](../users.md), [Open questions](../../open-questions.md), [Prototype vs real app](../prototype-vs-real.md)

This is the agreed flow for the real app. Dev status is for the real app: the [prototype](../prototype-vs-real.md) has older versions of some of these.

```
GODOWN                 GODOWN                 ACCOUNTANT
Create LR     ---->    Assign LR to     --->  Pending bill
Print LR               a truck's trip         Make bill, print, send
(no truck, no money)   LR goes to driver             |
                              |                      v
                              v               Collect from party
                       Location links         Pay truck owner
                       update the LRs
                       on that trip

ADMIN sees every step, plus profit
```

The client issues a blank LR with the truck number first, which this picture does not show yet ([Q22](../../open-questions.md)). A feature with many parts gets its own folder, like [LRs](lr/README.md).

`[CONFIRMED]` **Company switch (Ashwin, 2026-12-19):** keep today's UI, with the switch at the top: **All** shows every company together, and each company can be picked to see it alone. Freight owed, money, totals and profit all work both ways, which makes the weekly owner payments and cash easy to manage.

| Step | Feature | One line | Decision | Dev |
|---|---|---|---|---|
| 1-2 | [LRs](lr/README.md) | Enquiry, create and print the LR, numbers, cancelling, copies | mixed | not-started |
| 3, 5 | [Trips](trips.md) | Assign LRs to a truck's trip, stops and statuses | mixed | not-started |
| 4 | [Bills](bills.md) | Pending bills, make the bill, send it with its LR | mixed | not-started |
| 5 | [Location links](location-links.md) | The driver marks the truck's location through a link | mixed | not-started |
| 6 | [Payments](payments.md) | Collect from parties, pay truck owners, deductions | mixed | not-started |
| - | [Profit](profit.md) | Trip and company profit, admin only | mixed | not-started |
| - | [Truck master](trucks.md) | Truck list with owner, size and capacity, filters, kept apart from LRs | mixed | not-started |
| - | [Brokerage](brokerage.md) | Loading memos for trucks supplied to other companies, for commission | mixed | not-started |
| - | [Inactive clients](inactive-clients.md) | Notice of clients with no booking for a month or more (optional) | mixed | not-started |

Real-app work is on hold until the open questions are answered ([0010](../../decisions/0010-backend-on-hold.md)).
