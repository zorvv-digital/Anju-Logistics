---
title: Truck master
decision: mixed
dev: not-started
updated: 2026-12-19
---

# Truck master

> Up: [Features](README.md) · Related: [Trips](trips.md), [Creating the LR](lr/creating.md), [Client messages](../../research/client-messages/README.md)

A list of trucks the company knows, kept apart from LRs. Asked for by the client on 2026-12-16 and 2026-12-18. They called it "fairly urgent".

## What it holds

`[CONFIRMED]` For each truck ([16 Dec](../../research/client-messages/2026-12-16-whatsapp.md)):
- truck number
- owner name and phone
- number of tyres (6, 10, 12 wheel and so on)
- length in feet
- passing capacity (10, 12, 25, 30 MT and so on)
- home town (a district of Kerala)
- driver name and phone

## Truck list filters and history

`[CONFIRMED]` (Ashwin, 2026-12-19)
- Switchable filters on the truck list: **in transit**; **LRs assigned but not left yet** (to see if more LRs can still go on it); **no LR** (trucks not working with Anju right now).
- Picking a truck shows its full history with Anju: every trip, which drivers drove it, what goods it carried, and its owner. All from data the app already keeps.

## Drivers

`[CONFIRMED]` (Ashwin, 2026-12-19)
- A drivers list keeps each driver's name and phone. One driver has one phone number.
- Typing a driver's name suggests saved drivers. Picking one fills the name and phone.
- A drivers section, like the trucks one, to search and edit drivers.

## How it is used

- `[CONFIRMED]` A page to add a truck. On an LR, typing the truck number fills in the rest of its details (Ashwin, 2026-12-19).

- `[CONFIRMED]` The godown users enter a truck's details when they put its number on an LR.
- `[CONFIRMED]` A truck can also be added without any LR: a new truck seen in the market, whose owner they want to contact next time it comes, to give it a load ([18 Dec](../../research/client-messages/2026-12-18-whatsapp.md)). A simple tab of its own.
- `[CONFIRMED]` The list can be filtered, for example "all 10-wheel trucks", to find a truck when a load comes in.
- `[OPEN Q37]` Whether the godown users can see the filtered list, or only the owner ("the report generator is only for us").
- The prototype already keeps trucks, owners and drivers for assigning. This adds the extra fields and the separate tab.
