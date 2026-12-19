---
title: Location links
decision: mixed
dev: not-started
updated: 2026-12-19
---

# Location links

> Up: [Features](README.md) · Related: [Trips](trips.md), [0005 link expiry](../../decisions/0005-location-links-expire.md)

- `[CONFIRMED]` Every generated link is new and unique, and belongs to one trip. It can only update that trip.
- `[CONFIRMED]` Generating a new link expires the trip's previous link.
- `[CONFIRMED]` Locations already marked through an expired link are kept, and are used to show the journey. Because old links stop working, the driver cannot add locations out of order.
- `[CONFIRMED]` Marking the trip as completed expires all its links.
- `[CONFIRMED]` Locations are saved on the trip. An LR shows only the locations marked while it was on the truck. Once it is delivered, or taken off, it gets no more updates, while the remaining LRs on the trip still do.
- `[CONFIRMED]` The link uses only the phone's GPS. The driver cannot type the place instead, so a location can only be marked when GPS works (Q18). GPS needs the driver to allow location access, and may need a map service to show place names.
- `[CONFIRMED]` The link is sent to the driver by hand, not automatically ([0016](../../decisions/0016-location-link-by-hand.md)).
- `[CONFIRMED]` The accountant or admin generates the link, and staff send it to the driver on WhatsApp (Q10).
- Later, the same data can be used to show the sender and receiver where their goods are.
