# Plan

> Up: [Start here](../README.md) · Related: [Open questions](../open-questions.md), [How we work](../process/how-we-work.md)

## Where things stand

| Area | Status | Details |
|---|---|---|
| Frontend clean-up | done (2026-12-16) | The code was reorganised and tests were added. Every screen looks and works as before ([0011](../decisions/0011-frontend-clean-up.md)) |
| Client questions | in-progress | The client answered most on 2026-12-18 and sent new requests: truck master, loading memos, inactive client notice. Still open: Q4, Q14, Q22 to Q43, and Q44 and Q45 from Anju Roadways Gujarat's sheet ([open questions](../open-questions.md), [client messages](../research/client-messages/README.md)) |
| Backend | blocked | On hold until the open questions are answered ([0010](../decisions/0010-backend-on-hold.md)) |

**Frontend clean-up.** The plan is in `openspec/changes/clean-up-frontend-architecture/`, and where code goes is in the [frontend README](../../frontend/README.md). Things to know:
- Its specs describe the **prototype's** behaviour, so they do not match the new flow. Use them for what exists today, not for what to build.
- It renamed `anju-app/` to `frontend/` and moved the client's files to `docs/client/`, so older commits use the old paths.
- All reading and saving goes through `src/api/`, so a backend can replace `src/api/local/` later.
- It removed the unused Excel upload code. The client did ask for Excel upload, see Q14.
- How it was checked: lint, build and all 307 tests pass, and every one of the 110 spec scenarios has a test. The old and new versions were compared in Chrome on 122 screens with no differences, and clicking through saved the same data. The Excel download and the printed invoice and LR came out the same, and data saved by the old version still opens.
- What it found and left as it was: [known issues](known-issues.md).

**Backend.** `backend/` has a FastAPI app with a health check, settings, database connection and migrations setup. It has no tables, login or app features yet, and has not been connected to a real database ([backend README](../../backend/README.md)). No proposal has been written in `main`. A local branch `feature/plan-backend` has started an OpenSpec change `build-backend`, empty so far. The questions that affect its design most now are Q4, Q22, Q25 and Q27.

## Next steps

1. Update the client check page, [How we understand your business](https://claude.ai/artifact/LMwegToxcr1T4sEP25u4jF) (made 2026-12-19), to the 2026-12-18 answers before sharing it: only the open questions, with today's numbers, plus the truck master and loading memos. The client answers inside the page (text, photo or video, once invited as an Editor) or on WhatsApp with the question number. Record each answer here when it comes in.
2. The team decides Q22 (truck on the blank LR or not) and suggests options for Q31 (signature). Akshaj asks the client the rest, starting with Q4 and Q25, and answers Q14. A real example of one truck carrying several LRs, with its bills and what the truck owner was paid, would help too.
3. Ask a Malayalam speaker to check the [voice message summary](../research/voice-message.md) against the recording.
4. Confirm the [proposed decisions](../decisions/README.md) (marked proposed or mixed).
5. Ask the client Q32 to Q39, from their 2026-12-16 and 2026-12-18 messages.
6. Once the answers are in, update the features and write the OpenSpec proposal for the backend.

| File | Contents |
|---|---|
| [team.md](team.md) | Who does what |
| [known-issues.md](known-issues.md) | Problems found and not fixed yet |
