# Tasks

Every group ends with tests, type check, lint and build passing, and is its own commit.

## 1. Test setup

- [x] 1.1 Add Vitest, Testing Library, jsdom and coverage as dev dependencies, with `test` and `test:coverage` scripts; verify `npm test` runs one sample test
- [x] 1.2 Add shared test helpers: sample bookings, a fixed date, clean storage for each test, and a function that opens the app at a given page and role; verify a test opens the login page
- [x] 1.3 Save a storage entry written by the current app, including a payment and a deduction, as a test sample; verify a test reads it as version 4

## 2. Tests for today's rules

- [x] 2.1 Turn `calc.check.ts` into tests and add the missing trip-money scenarios; verify they pass on the current code
- [x] 2.2 Test booking checks, LR numbers, billing party and converting the form to a booking; verify every booking-management rule scenario passes, except the known deduction bug
- [x] 2.3 Test formatting, dates, amount in words and GST; verify the booking-documents wording scenarios pass
- [x] 2.4 Test periods, comparisons, chart points and top parties; verify the business-analytics calculation scenarios pass
- [x] 2.5 Test Excel rows and the checks for new parties, trucks and drivers; verify the booking-export and master-data rule scenarios pass
- [x] 2.6 Test saving, upgrading from versions 1, 2 and 3, and resetting; verify every app-data scenario passes

## 3. Bug fix: deductions lost on edit

- [x] 3.1 Write the "Saved with no changes" test with a deduction; verify it fails on the current code
- [x] 3.2 Keep deductions when a booking is edited; verify the test passes and commit the fix by itself

## 4. Tests for today's screens

- [x] 4.1 Test login, roles, menu and company switch; verify every user-access scenario passes
- [x] 4.2 Test the booking list, details, status, payments and undo; verify those booking-management and trip-money scenarios pass
- [x] 4.3 Test the booking form: errors, GST memory, saving and driver notices; verify those booking-management and truck-tracking scenarios pass
- [x] 4.4 Test the pickers, the add popup and material suggestions; verify the remaining master-data scenarios pass
- [x] 4.5 Test the truck owners page and the pay dialog; verify every owner-settlement scenario passes
- [x] 4.6 Test home, analytics, sheet view, print page and location updates; verify the remaining scenarios pass
- [x] 4.7 Compare test names with the specs; verify every scenario has a test, or is listed for the hand check in 10.3

## 5. Folders

- [ ] 5.1 Rename `anju-app/` to `frontend/` and update `.claude/launch.json`; verify the dev server starts
- [ ] 5.2 Move the client files to `docs/client/`; verify nothing in the app refers to their old paths
- [ ] 5.3 Move source files into the new folders, changing only imports; verify all tests pass with only their imports changed

## 6. Domain and lib

- [ ] 6.1 Split types, labels, money, LR numbers, booking checks, settlement and analytics rules into small `domain/` files; verify the rule tests pass
- [ ] 6.2 Write tests for one shared `parseAmount`, then use it in the booking form and pay dialog; verify the new and existing tests pass
- [ ] 6.3 Move the settlement rules out of `SettleDialog` and the status dates out of the store, with tests first; verify the rules are tested without a screen

## 7. API, store and services

- [ ] 7.1 Write tests for `localDb` (load, upgrade, save, first visit, reset), then build it; verify the sample from 1.3 loads with nothing lost
- [ ] 7.2 Write tests for the booking, master and session API, then build them; verify they pass
- [ ] 7.3 Split the store into data and session, loaded once at startup by a provider; verify the app-data scenarios pass
- [ ] 7.4 Write tests for each service (save booking, payments, deductions, status, location, settlement, add item, login, reset), then build them and switch the screens over; verify all tests pass
- [ ] 7.5 Verify by search that only `api/` uses browser storage and no component changes the store directly

## 8. Screens

- [ ] 8.1 Add the shared pieces listed in the design and replace the copies; verify all tests pass
- [ ] 8.2 Split the analytics page into a period hook, filter, tiles, chart card and breakdown cards; verify its tests pass and each file is within 300 lines
- [ ] 8.3 Split the pay dialog into a hook, trip row, deduction fields and summary; verify its tests pass and each file is within 300 lines
- [ ] 8.4 Move the booking form logic into a hook; verify the page only arranges its sections and the form tests pass
- [ ] 8.5 Split `sidebar.tsx` and drop the unused parts; verify the menu works at phone and computer widths
- [ ] 8.6 Load pages only when they are opened; verify the build makes a separate file for each page and the first download is smaller than today's 1.1 MB

## 9. Rules and clean-up

- [ ] 9.1 Remove the Excel upload code and other unused code; verify a search finds no references and the Excel download test passes
- [ ] 9.2 Add the 300-line limit and import rules to lint; verify a file that breaks each rule is rejected and the project passes
- [ ] 9.3 Fix the existing lint warnings where it is safe; verify any left are explained in the config
- [ ] 9.4 Write the README: what the app is, how to run and test it, where code goes and what is still demo-only; verify every command in it works

## 10. Final check

- [ ] 10.1 Run tests, coverage, type check, lint and build from a fresh install; verify all pass and rule code has at least 90% line coverage
- [ ] 10.2 Open the new version in a browser holding data saved by the old one; verify bookings, payments and deductions are all there
- [ ] 10.3 Go through every screen as owner and accountant at phone and computer widths, including printing and the Excel file; verify they match the old version
- [ ] 10.4 List anything found but not changed; verify the list is in the final summary
