# Anju Logistics

An app for two transport companies to manage lorry receipts (LRs), trucks, bills and payments. These files are how knowledge passes between people and Claude sessions, so read them before planning or building features:

- `docs/app-flow.md`: how the real app should work, and the questions still open. This is the source of truth.
- `docs/project-notes.md`: background, client terms and requests, decisions and why, current status and next steps.
- `openspec/`: plans for individual changes.
- `backend/README.md`: how to run the FastAPI backend and where its code goes.

`frontend/` is a prototype. Where the code or its specs differ from `docs/app-flow.md`, the doc wins.

## Don't forget: keep the docs updated

Do this in the same turn, without being asked:

- **A question gets answered, or the flow changes:** update `docs/app-flow.md` by following the steps at its top.
- **Something new is unclear:** add it there as the next Q number, and tag the affected flow text `[GREY Qn]`.
- **The user explains something about the client, the business or a decision:** add it to `docs/project-notes.md`, with who said it and the date. Do not leave it only in the chat or in Claude's own memory.
- **Work starts, finishes or changes direction:** update "Where things stand" in `docs/project-notes.md`.
- **A change affects the summary below:** update this file too.

Only the user's or the team's answer settles a question. Never turn an assumption into a decision yourself. Keep customer, tax and bank details out of these files.

## What needs clarity

- If someone asks what is unclear, undecided or left to ask the client, answer from "Questions we need answered" in `docs/app-flow.md`.
- Text tagged `[GREY Qn]` is an assumption. Say so before building on it.

## The flow in short

1. **Godown team** creates and prints the LR. It has no truck and no money details.
2. **Godown team** assigns the LR to a trip (one truck, one journey, many LRs).
3. **Accountant** gets it as a pending bill, makes the bill, collects from the party and pays the truck owner.
4. **Admin** sees everything. Only the admin sees profit and totals.

Easy to get wrong:

- Freight, truck owner payments, deductions and locations belong to the trip, not the LR.
- A cancelled LR number is reused by the next new LR in the same company. No number may be left unused.
- Each new location link expires the trip's previous one. Locations already marked are kept.
