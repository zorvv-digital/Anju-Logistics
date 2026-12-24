---
title: Prototype vs real app
decision: mixed
updated: 2026-12-22
---

# Prototype vs real app

> Up: [Product](README.md) · Related: [Features](features/README.md), [frontend README](../../frontend/README.md)

The code in `frontend/` is a prototype. Its code and its OpenSpec specs show what exists today, not what to build. Where they disagree with [features/](features/README.md), the features win.

## What the prototype does today

Recorded as specs in `openspec/changes/clean-up-frontend-architecture/specs/`, one per area: bookings (LRs), trip money, truck owner settlement, parties, owners, trucks, drivers and places, truck tracking, analytics for the owner, the printable invoice and LR, the sheet view and Excel download, login and the company switch, and how data is kept in the browser.

It was built in steps: the first version, then a dashboard redesign, all-time analytics and truck owner search, an analytics chart and demo bookings (Ashwin and Akshaj, November 2026), then another billing party, per-trip owner payments with deductions and a GST fix (Akshaj, 2026-12-15), then the [clean-up](../plan/README.md) (2026-12-16), then a Truck details tab on Truck owners, with filters and each truck's history, and truck size, home town and owner and driver phones on the booking form (Akshaj, 2026-12-22, see [Truck master](features/trucks.md#in-the-prototype-2026-12-22)), then Anju Roadways Gujarat as a third company, with its 7 LRs from the client's sheet in the demo data (Akshaj, 2026-12-22, see [client records](../research/client-records.md#anju-roadways-gujarat-sheet)).

## Differences

| Area | Prototype | Real app |
|---|---|---|
| Users | Owner and accountant | Admin, accountant and godown team |
| LR and bill | Created together | LR first, then bill after the LR is assigned |
| Truck | Chosen on the LR form | Assigned later, on a separate page |
| LRs per truck | Truck details sit on each LR | Many LRs on one trip |
| Freight, payments to truck owner, deductions | On each LR | On the trip |
| Locations | On each LR | On the trip, shown on the LRs it is carrying |
| LR number | Highest number plus one | Lowest cancelled number first, then the next new one |
| Data and login | Saved in the browser, with demo logins | Needs a real database and logins, on free hosting. Old Excel records are moved in once `[OPEN Q14]` |
