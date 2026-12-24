# Anju Logistics

An app for three transport companies (Anju Logistics, Anju Roadways and Anju Roadways Gujarat) to manage lorry receipts (LRs), trucks, bills and payments.

**Start every task at [docs/README.md](docs/README.md).** It is the single entry point to the project's docs. The md files are how knowledge passes between people and AI sessions. Anything left only in a chat is lost to everyone else.

Non-negotiable rules (full version, and what to read for each kind of work: [docs/process/agent-rules.md](docs/process/agent-rules.md)):
- Pull the latest `main` first, read the [plan](docs/plan/README.md), and run `git status`. Leave changes you did not make alone.
- The docs are the source of truth. `frontend/` is a prototype, so its code shows what exists today, not what to build.
- Never mark your own idea `[CONFIRMED]`. Use `[PROPOSED]` and ask. Text tagged `[OPEN Qn]` is an assumption: say so before building on it.
- Update the docs in the same change as the work, without being asked ([what to update](docs/process/docs-conventions.md#what-to-update)).
- Keep customer, tax and bank details, passwords and keys out of the docs.
- Others only see doc changes once they are in `main`. Tell the user, and offer a pull request.

## The flow in short

1. **Godown team** creates and prints the LR. It has no money details, and no truck until step 2 (the client may want the truck on it from the start, see Q22).
2. **Godown team** assigns the LR to a trip (one truck, one journey, many LRs), and later updates its status and proof of delivery.
3. **Accountant** gets it as a pending bill, makes the bill, collects from the party and pays the truck owner.
4. **Admin** sees everything. Only the admin sees profit and totals.

Easy to get wrong:

- Freight, truck owner payments, deductions and locations belong to the trip, not the LR.
- Cancelling an LR either gives its number to the next new LR in the same company, or keeps the LR as CANCELLED with its number skipped for good. No number may go missing.
- The app also has a truck master and loading memos (truck brokerage), which are not about LRs.
- Each new location link expires the trip's previous one. Locations already marked are kept.
