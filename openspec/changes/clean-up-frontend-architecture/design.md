# Design

## Context

See proposal.md for the motivation and specs/ for the behaviour to protect. These facts about the current code shape the approach:

- All data and the login live in one Zustand store (`src/store/useStore.ts`). Its `persist` middleware writes everything to one browser storage entry, `anju-demo`, version 4.
- Components call the store directly, about 35 times across 18 files. There is no API or server call anywhere.
- Layers point the wrong way in places. `lib/excel.ts` imports from the store, and `store/ensureMaster.ts` imports from a component folder.
- `LrFormPage.tsx` holds the rules for saving a booking (GST write-back, driver notice), and `SettleDialog.tsx` holds the settlement rules.
- Amount parsing is written three times, in `lrForm.ts`, `SettleDialog.tsx` and `excel.ts`, with slightly different results for bad input.
- The only checks are a handful of assertions in `calc.check.ts`, which no npm script runs.
- Type check and build pass. Lint gives 8 warnings and no errors.

## Goals / Non-Goals

**Goals:**

- A new developer can tell where a piece of code belongs from its job alone.
- Business rules can be tested without rendering a screen.
- Replacing browser storage with a server mostly means rewriting `api/`.

**Non-Goals:**

- Choosing the backend language, framework or database.
- Loading, retry and offline states for a server that does not exist yet.
- Changing how any screen looks.

## Decisions

### 1. Layers, with imports going one way

```
frontend/src/
  app/          App, routes, providers, layout shell
  features/     one folder per area: page, components, hooks
                bookings, owners, analytics, masters, documents, sheet, auth, home
  components/   shared by two or more features: ui/ (shadcn), common/
  services/     one function per user action: saveBooking, settleOwner, ...
  api/          the only code that touches storage; a server client later
  store/        data on screen, login and company choice; selectors
  domain/       types, labels, money rules, validation; plain functions
  lib/          formatting, dates, number parsing; knows nothing about bookings
  test/         shared test setup and sample data
```

| Layer | May import from |
|---|---|
| `lib` | nothing else in the app |
| `domain` | `lib` |
| `api` | `domain`, `lib` |
| `store` | `domain`, `lib` |
| `services` | `api`, `store`, `domain`, `lib` |
| `components` | `domain`, `lib` |
| `features` | `components`, `services`, `store`, `domain`, `lib` |
| `app` | everything |

A feature may use another feature only through that feature's `index.ts`. The booking form, for example, needs the party picker from `masters`.

*Alternative:* keep folders by file type (`pages/`, `components/`). It needs fewer moves, but one change to bookings would still touch four distant folders.

### 2. `api/` is shaped like the server that will replace it

A backend with a database is planned. It will be the only source of truth, and every change will be one transaction on the server. So the rules for the frontend are:

- Every user action that saves something is **one** API call, even when it changes several records. Saving a booking also updates the party's GST, and paying an owner updates many trips.
- The API decides ids, dates and the updated records. Services send what the user asked for, and the store keeps what comes back.
- The form still checks input so users get quick messages. The server will have to check it again.
- Every function returns a promise.

```
page → hook → services/saveBooking → api.saveBooking → updated records → store
```

`api/local/` is a stand-in for the server, built on browser storage. It is the only code that touches storage, and it goes away when the backend arrives.

The store stops using `persist`. A provider loads the data once at startup and shows the existing loading state until it is ready.

*Alternative:* keep `persist` and add the API later. That is less work now, but every call that saves something would need changing again.

*Alternative:* add a data-fetching library now. It earns its place once there is a server to fetch from, so it waits for the backend.

### 3. Saved data keeps its key, version and shape

`localDb` reads and writes the same `{ state, version }` entry that `persist` wrote under `anju-demo`, still at version 4. The upgrade steps move across unchanged. An entry written by the current app becomes a test sample, so compatibility is proven rather than assumed. It also means switching back to the old version works.

### 4. Tests first, in two ways

**Code that already exists:** write the test against today's code, see it pass, then move the code. While moving code, only a test's imports may change. If an expected result has to change, the move broke something.

**Code that is new** (api, services, hooks) **and the bug fix:** write the test, see it fail, then write the code.

| Level | Covers | Tools |
|---|---|---|
| Unit | `domain`, `lib`, `api`, `services` | Vitest |
| Screen | what users see and do, one file per feature | Vitest, Testing Library, jsdom |
| By hand | printing, Excel file, layout on a phone and a computer | browser |

Each scenario in specs/ has at least one test whose name includes the scenario's name, so a missing one is easy to spot. `domain`, `services`, `api` and `lib` must keep at least 90% line coverage. Screens are judged by scenarios, not by a percentage.

*Alternative:* browser tests with Playwright. They are slower and need more upkeep, and are more useful once a backend exists.

### 5. The 300-line limit and import rules are enforced by lint

Oxlint's `max-lines` (300, as an error) and `no-restricted-imports` (per folder, from the table above) run in `npm run lint`. I tried both on this repo, and the line limit flags exactly the three known files. The limit covers code, tests and scripts. It does not cover data (`seed.json`) or the lock file.

The shadcn `sidebar.tsx` (721 lines) is split into `ui/sidebar/`, keeping only the parts the app uses. Its import path stays the same. The cost is that the shadcn command can no longer update it automatically.

### 6. Shared pieces come only from real repetition

| New shared piece | Replaces |
|---|---|
| `SearchBox` | the same box in Bookings and Truck owners |
| `LrNotFound` | three copies: details, edit, print |
| `StatTile` | small coloured money tiles in Home, Truck owners and the pay dialog |
| `BalanceText` | the balance display in the bill and truck sections |
| `CompanyTabs` | the company tabs in the top bar and the booking form |
| `PaymentRow` | payment and deduction rows on a booking |
| `parseAmount` | two form versions of reading an amount |
| `COMPANIES` | repeated company lists |

Nothing is shared just in case. Code used once stays with its feature.

### 7. The bug fix is its own commit

`draftToLr` builds a new booking without `ownerDeductions`, and saving replaces the old one. The fix carries them over, like receipts and payments. It starts with a failing test and gets its own commit, so it can be released without the rest.

## Risks / Trade-offs

- **A move changes behaviour without anyone noticing** → tests come first, each step is a separate commit, and every step must pass tests, type check, lint and build.
- **Saved bookings are lost** → a sample written by the current app is loaded in a test, and the storage key and version do not change.
- **Other branches conflict with the moves** → agree on a pause before starting. Moves are committed without edits, so Git can follow the renames.
- **More files and folders** → accepted. Each file has one job, and the README explains where things go.
- **jsdom cannot show layout or printing** → those are checked by hand in a browser at the end.
- **Client files stay in Git history after the move** → moving them does not make them private. Removing them fully means rewriting history, which is a separate decision.

## Migration Plan

1. Work on `feature/clean-up-frontend`, one commit per task group.
2. Check every screen in a browser before merging.
3. Point any deploy setup at `frontend/` in the same release.

To go back, revert the merge. Saved data works with both versions.
