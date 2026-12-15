# Anju Logistics frontend

React, TypeScript, Vite and Tailwind.

## Run it

You need [Node.js](https://nodejs.org/) 24.15 or newer. Run these in `frontend/`:

| To | Run |
|---|---|
| Install | `npm install` |
| Start | `npm run dev`, then open the address it prints |
| Test | `npm test` |
| Test again on every change | `npm run test:watch` |
| See how much is tested | `npm run test:coverage` |
| Check code rules | `npm run lint` |
| Check types and build | `npm run build` |
| Try the build | `npm run preview` |

The login page lists the demo logins.

## Where code goes

```
src/
  app/          routes, the page frame, and everything the whole app needs around it
  features/     one folder per area: bookings, owners, analytics, masters, documents, sheet, auth, home
  components/   shared by two or more features: ui/ (shadcn) and common/
  services/     one function per user action, such as saveBooking or settleOwner
  api/          the only code that reads or saves data
  store/        a copy of the data for the screens, the login and the chosen company
  domain/       types, labels and business rules, as plain functions
  lib/          formatting, dates and reading numbers. Knows nothing about bookings
  test/         shared test setup and sample data
```

Each folder may only use the ones listed:

| Folder | May use |
|---|---|
| `lib` | nothing else in the app |
| `domain` | `lib` |
| `api` and `store` | `domain`, `lib` |
| `services` | `@/api`, `store`, `domain`, `lib` |
| `components` | `domain`, `lib` |
| `features` | everything except `api` and `app`. Another feature only through its `index.ts` |
| `app` | everything |

`npm run lint` checks this, and that no file is over 300 lines.

## How saving works

```
page → services/saveBooking → api.saveBooking → the saved records come back → store → page
```

- One user action is one `api` call, even when it changes several records.
- `api` decides ids, dates and the final records. Nothing else makes them up.
- The store is only a copy. Only services change it, with what `api` sent back.

This is so a real server can take over. [src/api/contract.ts](src/api/contract.ts) lists every call. `src/api/local/` does the work in browser storage for now. When the backend is ready, write a second version of the contract that calls it, switch to it in [src/api/index.ts](src/api/index.ts), and delete `src/api/local/`.

## Adding something

1. Put rules and sums in `domain/` as plain functions, with a test first.
2. If it saves something, add the call to `api/contract.ts`, build it in `api/local/`, then add a service.
3. Build the screen in its feature folder. Move a piece to `components/common/` once a second feature needs it.
4. Run `npm test`, `npm run lint` and `npm run build`.

Tests sit next to the code they check. Screen tests open the whole app with sample data from `src/test/`.

## Only for the demo

- **Data** is kept in one browser. Clearing the browser's data deletes it, and other devices cannot see it.
- **Logins** are written in the code, so anyone can read them. They are not secure.
- **Location links** are not really sent to the driver.
- **The first visit** shows sample bookings. "Reset demo data" in the account menu brings them back and deletes everything else.

Do not change the storage key `anju-demo` or the shape of what is saved without adding a step in `src/api/local/upgrade.ts`, or people lose their bookings.
