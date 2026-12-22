---
title: Truck master
decision: mixed
dev: not-started
updated: 2026-12-22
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
- `[CONFIRMED]` The truck list sits on the **Truck owners** page as a second tab, **Truck details**, next to **Freight details**, which holds what owners are owed and Pay (Akshaj, 2026-12-22).

### In the prototype (2026-12-22)

The prototype has the Truck details tab, asked for by Akshaj. It shows every truck across both companies, with filters **All trucks**, **In transit**, **Loading** and **No LR**, each with a count. It can be searched by truck number, owner or driver. Clicking a truck shows everything the prototype has on file: for the truck, where it is now, the LRs on it, its last marked location, its LRs with us and their dates, which companies it carried for and the goods; for the owner, name, phone, PAN and their other trucks; for drivers, the last driver with phone and LRs driven, and everyone who drove it before. Below that, every LR it carried, newest first, with the driver and status (Akshaj asked for all the details, 2026-12-22).
- `[PROPOSED]` The name **Loading** for "LRs assigned but not left yet", to keep the filter short.
- The prototype has no trips, so a truck's state comes from its LRs: any LR on the road makes it in transit, any booked LR not yet left makes it loading, and otherwise it has no LR. The real app takes it from the truck's trips.
- The booking form's Truck section shows the truck number, owner (name and PAN) and owner phone, home town, tyres, length in feet, passing in MT, and the driver with phone (Akshaj asked, 2026-12-22). Picking a truck or driver fills these in from what is on file. Changes are saved back to the truck, its owner and the driver, and an emptied box keeps what is on file. Tyres and passing suggest common sizes, and home town suggests the 14 Kerala districts, but any value can be typed.
- The demo data has dummy values for these where the client's data had none: tyres, length, passing and home town for every truck, and phone numbers starting 9000000 for owners and drivers. Data already saved in a browser gets the same dummies for its blanks when the app opens.
- It does not have adding a truck without an LR, filtering the list by size (for example "all 10-wheel trucks"), or the drivers section yet.
- Like Freight details, it ignores the company switch at the top. The [company switch](README.md) decision says money and lists should work for one company or both.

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
