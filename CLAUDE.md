# Anju Logistics

An app for two transport companies to manage lorry receipts (LRs), trucks, bills and payments.

The md files are how knowledge passes between people and Claude sessions. Anything left only in a chat is lost to everyone else.

## Before you start

1. Pull the latest `main`, so you read the current docs.
2. Read "Where things stand" in `docs/project-notes.md`. It says what is in progress and what is on hold. If the user asks for something on hold, tell them before building it.
3. Run `git status`. Leave changes you did not make alone, as another person or session may be working in the same folder.
4. Read what the work needs:

| Work | Read |
|---|---|
| Planning or building any feature | `docs/app-flow.md`, then the README of the part you are changing |
| Frontend | `frontend/README.md` |
| Backend | `backend/README.md` |
| The client, their terms, or why something was decided | `docs/project-notes.md` |
| A change already planned | its folder in `openspec/changes/` |

**If they disagree:** `docs/app-flow.md` wins. `frontend/` is a prototype, so its code and specs show what exists today, not what to build.

## Don't forget: keep every md file updated

Update the docs in the same turn as the change, without being asked. Before finishing, check whether anything you did or learned makes one of these out of date:

| File | Update it when |
|---|---|
| `docs/app-flow.md` | A question is answered, the flow changes, or something new is unclear. Follow the steps at its top. A new question gets the next Q number, and the flow text it affects gets a `[GREY Qn]` tag |
| `docs/project-notes.md` | The user explains something about the client, the business or a decision (note who said it and the date), or work starts, finishes, pauses or changes direction |
| `frontend/README.md`, `backend/README.md` | Commands, setup, folders or code rules change |
| `README.md` | A top-level folder is added, renamed or changes purpose |
| `openspec/changes/<name>/` | The plan changes or a task is finished |
| `CLAUDE.md` | The flow summary below, a file listed here, or a way of working changes |

- **Answers from the client:** match each one to its Q number. If an answer is partial or unclear, record what is known, keep the question open, and ask about the rest.
- **Who decides:** only the user's or the team's answer settles a question. Never turn an assumption into a decision yourself.
- **One place for each fact:** link to the file that has it instead of repeating it.
- **Private details:** keep customer, tax and bank details, passwords and keys out of these files.
- **Sharing:** others only see an update once it is in `main`. Tell the user when doc changes are not there yet, and offer to open a pull request.

## What needs clarity

- If someone asks what is unclear, undecided or left to ask the client, answer from "Questions we need answered" in `docs/app-flow.md`.
- Text tagged `[GREY Qn]` is an assumption. Say so before building on it.

## The flow in short

1. **Godown team** creates and prints the LR. It has no money details, and no truck until step 2 (the client may want the truck on it from the start, see Q22).
2. **Godown team** assigns the LR to a trip (one truck, one journey, many LRs), and later updates its status and proof of delivery.
3. **Accountant** gets it as a pending bill, makes the bill, collects from the party and pays the truck owner.
4. **Admin** sees everything. Only the admin sees profit and totals.

Easy to get wrong:

- Freight, truck owner payments, deductions and locations belong to the trip, not the LR.
- Cancelling an LR either gives its number to the next new LR in the same company, or keeps the LR as CANCELLED with its number skipped for good. No number may go missing.
- Each new location link expires the trip's previous one. Locations already marked are kept.
