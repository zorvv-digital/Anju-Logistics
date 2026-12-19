---
title: Trips
decision: mixed
dev: not-started
updated: 2026-12-19
---

# Trips

> Up: [Features](README.md) · Related: [LRs](lr/README.md), [Location links](location-links.md), [Payments](payments.md), [0013 trip](../../decisions/0013-trip.md)

A trip is one truck on one journey `[PROPOSED]` ([0013](../../decisions/0013-trip.md)). Freight, truck owner payments, deductions and locations belong to the trip, not the LR.

## Assigning LRs to a truck

- `[CONFIRMED]` Godown assigns LRs on a different page from LR creation.
- `[CONFIRMED]` One trip carries many LRs, from many parties ([0003](../../decisions/0003-one-truck-many-parties.md)). LRs can be linked to a trip or unlinked from it.
- `[CONFIRMED]` An LR is on one trip at a time, and its goods are never split across two trucks (Q12).
- `[CONFIRMED]` LRs from both companies can share a trip. The truck's freight is one amount for the whole trip, and it is settled with the truck owner all together On a shared trip it is split between the companies by weight, for [profit](profit.md) (Q2).
- `[CONFIRMED]` While assigning, godown can add a new truck, truck owner or driver (Q15). The truck's details go into the [truck master](trucks.md).
- `[OPEN Q27]` The accountant or admin enters the trip's freight after the godown assigns the truck.
- `[CONFIRMED]` The printed LR is handed to the driver.
- `[CONFIRMED]` An LR can move to another truck, before or after loading, and keeps its number ([moving](lr/numbers-and-cancelling.md#moving-to-another-truck)).
- `[OPEN Q22]` The client puts the truck number on the blank LR first. Whether the app does the same is not decided ([creating the LR](lr/creating.md)).
- `[CONFIRMED]` Assigning puts the LR in the accountant's pending bills ([0006](../../decisions/0006-pending-bill-on-assign.md), [Bills](bills.md)).

## The journey

- `[CONFIRMED]` A trip can have several stops, and LRs can be delivered at any of them (Q1).
- `[CONFIRMED]` Stops are not stored. Each LR has its own "to" place and is marked delivered when it gets there; its delivered time is what stops its location updates (Ashwin, 2026-12-19).
- `[CONFIRMED]` Trip and LR statuses (truck left, LR delivered, trip completed) are updated by the godown team, the office team that enters LR details (Q9). `[OPEN Q32]` The client's list of godown work leaves this out.
- `[CONFIRMED]` They also update the proof of delivery (POD). `[OPEN Q23]` What a POD record holds. For now: the LR is marked delivered, with a date.
- `[CONFIRMED]` The driver marks the truck's location through [location links](location-links.md).
