# Project notes

Background, decisions and current status, for anyone new to the project (person or Claude). How the app should work, and what is still undecided, is in [app-flow.md](app-flow.md).

**Last updated:** 2026-12-16

## What this project is

Anju Logistics and Anju Roadways are two transport companies run by one owner, with an office in Ahmedabad. They book goods for customers and send them on trucks that belong to other people. They earn the difference between what the customer pays and what the truck owner is paid.

They run this in Excel and on printed LR books today. We are replacing that with an app for the admin, the accountant and the godown team. Ashwin explains what the app should do, and Akshaj is asking the client the open questions.

It started as a prototype in the browser, to show the client. We are now planning the real app.

## Terms the client uses

| Term | Meaning |
|---|---|
| LR (lorry receipt), or G.C. No. | The document and number for one consignment. Both names mean the same number |
| Consignor / consignee | Sender / receiver of the goods |
| Billing party | Whoever pays the bill: the consignor, the consignee or someone else |
| Billing amount | What the customer pays Anju |
| Freight | In their Excel, what Anju pays the truck owner. On the printed LR, the same word means the customer's charge |
| TBB | To be billed: the customer pays Anju later |
| To pay | The receiver pays the driver directly on delivery |
| Paid | Paid at booking |
| Owner / broker | The person Anju pays for the truck. Not the same as the admin, who owns the company |
| Godown | The warehouse team. It may be written "god down" in messages |

## What the client asked for

From their handwritten notes in `docs/client/`. Where [app-flow.md](app-flow.md) says something different, it is newer and wins.

- Profit and expenses are kept separately for the two companies, but what is owed to a truck owner shows as one amount across both.
- A dashboard shows how much customers still owe, and how much is owed to truck owners.
- Upload an Excel file to update records, see the records in an Excel-style view, and download them as Excel.
- Show profit, overall amount and freight given.
- The accountant must not see the month's receipts or profit, but can see billing amount, freight and remaining amounts.
- The owner can see everything.
- Booking form: automatic date and numbers, dropdowns for parties, places and vehicles, and GST, truck owner and PAN filled in automatically.
- Invoice as a PDF download.
- A location link sent to the driver automatically every 3 to 5 hours.

The notes list two logins, owner and accountant. The godown login was added later by Ashwin.

## Client files in `docs/client/`

| File | What it is |
|---|---|
| `Plans and details 1` to `3` (jpeg) | The handwritten notes summarised above |
| `Book1.xlsx` | Their real records, with one sheet per company |
| `PEEKEY ENTERPRISES BILL NO 1010...pdf` | A real invoice and its filled-in LR |
| `WhatsApp Image ... 8.47.48 AM` | The blank Anju Logistics LR form |
| `LR Format.jpeg`, `WhatsApp Image ... 8.47.49 AM` | Terms printed on the back of the LR |
| `WhatsApp Audio ...ogg` | A voice message from the client. **Nobody has written down what it says yet** |

These hold real customer, tax and bank details. Do not copy them into other documents, tests or outside services.

## What their real records show

Useful when designing, but these are observations from the sample PDF and the first rows of each Excel sheet, not confirmed rules.

- **The invoice uses the LR's number, but is made later.** LR 1010 is dated 14 Nov 2026 and invoice 1010 is dated 20 Nov 2026. This fits the new flow, where billing is a separate step.
- **One truck already carries several LRs.** Some rows have "Incl in LR#881" instead of a freight amount, so one LR holds the freight for the others. Trips replace this workaround.
- **One bill already covers several LRs.** Some rows have "Incl in LR#884" or "Incl in LR#3123" as the billing amount. See Q3.
- **The same truck appears in both companies' sheets** with dates two days apart, which hints at shared trips. See Q2.
- **"TOPAY" is written in the truck owner's Paid column**, with no balance left to pay. See Q5.
- **Discount and TDS share one column.** See Q16.
- **No GST is added on the invoice.** It says tax is payable by the recipient at 5% under reverse charge.
- **The number series are separate:** the sampled rows are in the 880s for Logistics and the 3120s for Roadways. See Q13.

## Decisions and why

| Date | Decision | Why | From |
|---|---|---|---|
| 2026-12-16 | Three users: admin, accountant, godown team | Matches how the team works | Ashwin |
| 2026-12-16 | LR, truck and bill are separate steps | The prototype made them together, which is not the real flow | Ashwin |
| 2026-12-16 | One truck carries LRs from many parties | That is how goods are sent | Ashwin |
| 2026-12-16 | Cancelled LR numbers are reused | No number may go missing | Ashwin |
| 2026-12-19 | Cancelling can also skip a number: the LR stays as CANCELLED with its number, which is never reused | The client asked for this provision | Client, via Akshaj |
| 2026-12-16 | Each location link is new, for one trip, and expires the one before | Keeps the journey in order | Ashwin |
| 2026-12-16 | Pending bill appears when the LR is assigned to a truck | | Ashwin ("I guess", so worth confirming) |
| 2026-12-16 | Accountant and admin both handle freight for now | To be discussed with the team, see Q6 | Ashwin |
| 2026-12-16 | Free hosting | It is a very basic app | Ashwin |
| 2026-12-16 | Backend in FastAPI (Python), with one folder per feature | Matches the frontend layout, and bills and trips can be added later without touching the rest | Ashwin, from three options |
| 2026-12-16 | Backend work is on hold until the grey areas are clear. Akshaj asks the client | Avoids building on guesses | Ashwin |
| 2026-12-16 | The frontend clean-up changes only the code, and every screen stays exactly the same | Users should not notice it | Ashwin |
| 2026-12-16 | Every md file is kept up to date as we work | So new Claude sessions and team members know what we know | Ashwin |
| 2026-12-19 | The client answered Q2, Q3, Q5, Q9, Q10, Q11, Q13, Q15 and Q17, and part of Q4. The answers are in [app-flow.md](app-flow.md#answered-questions) | | Client, via Akshaj |

### Proposed by Claude, not confirmed
- **Use a "trip"** (one truck, one journey) to hold freight, payments, deductions and locations. Ashwin has used the term since and raised no objection.
- **No amounts on the LR the godown prints.**
- **Reuse the lowest cancelled number first.** This fits Ashwin's example, which had only one cancelled number.
- **Supabase free plan** for the PostgreSQL database, and **Cloudflare Pages** for hosting the frontend. Hosting for the FastAPI backend and the login method are not chosen yet. Supabase's free plan is understood to pause after about a week without use and to have no automatic backups, so check its current limits and plan a scheduled backup.

## Where things stand

**Frontend clean-up, finished on 2026-12-16.** The code was reorganised and tests were added. Every screen looks and works as before. The plan is in `openspec/changes/clean-up-frontend-architecture/`, and where code goes is in `frontend/README.md`. Things to know:
- Its specs describe the **prototype's** behaviour, so they do not match the new flow. Use them for what exists today, not for what to build.
- It renamed `anju-app/` to `frontend/` and moved the client's files to `docs/client/`, so older commits use the old paths.
- All reading and saving goes through `src/api/`, so a backend can replace `src/api/local/` later.
- It removed the unused Excel upload code. The client did ask for Excel upload, see Q14.
- It fixed one bug: editing a booking used to delete the truck owner's deductions, so the owner looked owed more than they were. Bookings edited before the fix may have lost deductions.

Found during the clean-up and left as they were:
- On the booking form, the first press of Save marks the wrong fields but does not jump to the first one. The second press does.
- In the Sheet view, the Deductions column is not shown as money like the other amounts.
- `npm audit` reports 5 known problems in packages that come with `shadcn`. It is a tool for adding components, so check whether it can move out of the app's own packages.
- The client's files are still in the Git history at their old place. Anyone with access to the repository can open them.

**Backend, on hold.** Work continues once the grey areas are clear. `backend/` has a FastAPI app with a health check, settings, database connection and migrations setup. It has no tables, login or app features yet, and has not been connected to a real database. See `backend/README.md`. No proposal has been written. Most design questions are now answered. The ones still affecting its design are Q21 (Anju Roadways Gujarat), Q22 (when the truck goes on the LR) and the rest of Q4.

**Next steps**
1. Akshaj answered most questions on 2026-12-16, and the client answered the rest on 2026-12-19. Their answers raised Q21 to Q24, and Q4 and Q14 are still open (Akshaj will answer Q14). Ask about these next, see [app-flow.md](app-flow.md#questions-we-need-answered). A real example of one truck carrying several LRs, with its bills and what the truck owner was paid, would help too.
2. The team decides how the bill PDF reaches the party: the client wants a PDF, not a link (Q11).
3. Listen to the client's voice message and write down what it says here.
4. Confirm the items proposed by Claude.
5. Once the answers are in, update the flow and write the OpenSpec proposal for the backend.

## Working on the project

- **Run it:** in `frontend/`, run `npm install`, then `npm run dev`. Other commands are `npm test`, `npm run lint` and `npm run build`.
- **Run the backend:** see `backend/README.md`.
- **Data:** the prototype keeps everything in the browser. It does not use the backend yet, and its logins are demo only.
- **Plan features with OpenSpec:** `/opsx:explore` to think something through, `/opsx:propose` to write the plan, `/opsx:apply` to build it. This needs the `openspec` command, installed with `npm install -g @fission-ai/openspec`.
- **Other project skills in `.claude/skills/`:** Ponytail keeps code simple, and Impeccable is for interface design.
- **Sharing work:** use a feature branch and a pull request to `main`.
