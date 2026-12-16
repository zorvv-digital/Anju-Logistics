# Proposal

## Why

The app began as a frontend-only prototype and grew into real development before the domain was clear. Screens now mix display, business rules and saving in the same files, and almost none of it is tested, so each new feature risks breaking an old one. We clean this up now, before more features and a backend are added.

## What Changes

- Organise the frontend into layers with one job each: screens, services (actions), domain (business rules), api (reading and saving data) and store (what is on screen).
- Put all reading and saving behind one data-access layer. It uses browser storage today and is where a backend will plug in later.
- Record today's behaviour as specs, and cover every scenario with an automated test before the code behind it moves.
- Replace repeated code with shared components and functions.
- Keep every source file to 300 lines or fewer, enforced by lint.
- **Bug fix:** editing a booking no longer deletes its truck-owner deductions. Today, opening a booking and pressing Save removes them, and the amount owed to the owner goes back up.
- Remove code that no screen uses: the Excel upload code, the progress and toggle components, and a few leftover functions. Excel download stays.
- Rename `anju-app/` to `frontend/`, and move the client's files from the repo root to `docs/client/`.
- Replace the template README with a real one.

Apart from the bug fix, users see no difference. Bookings already saved in a browser keep working.

### Not in this change

- A backend, real login, or actually sending tracking links.
- New features or design changes.
- Found but left alone: in Sheet view, the Deductions column is not formatted as money like the other amount columns.

## Capabilities

The project has no specs yet. These record what the app already does; only the deduction fix is new behaviour.

### New Capabilities

- `booking-management`: creating, editing, finding and progressing bookings (LRs)
- `trip-money`: what is billed, received, owed and earned on a trip, and recording payments
- `owner-settlement`: what each truck owner is owed, and paying them across trips
- `master-data`: choosing and adding parties, owners, trucks, drivers and places
- `truck-tracking`: location updates and the driver's tracking link
- `business-analytics`: billed, freight and profit over time, for the owner
- `booking-documents`: the printable invoice and lorry receipt
- `booking-export`: the sheet view and Excel download
- `user-access`: login, roles and the company switch
- `app-data`: how data is kept between visits, upgraded and reset

### Modified Capabilities

None.

## Impact

- **Code:** every file under `anju-app/src` may move or be split. Open feature branches will conflict, so merge or pause them first.
- **Dependencies:** adds test tools for development only. Nothing is added to the app users download.
- **Saved data:** same storage key and format, so no migration is needed.
- **Tooling:** paths change in `.claude/launch.json` and in any deploy setup that points at `anju-app/`.
