---
title: Rules for AI agents
decision: confirmed
updated: 2026-12-19
---

# Rules for AI agents

> Up: [Process](README.md) · Related: [Docs conventions](docs-conventions.md), [How we work](how-we-work.md)

## Before you start

1. Pull the latest `main`, so you read the current docs.
2. Read the [plan](../plan/README.md). It says what is in progress and what is on hold. If the user asks for something on hold, tell them before building it.
3. Run `git status`. Leave changes you did not make alone, as another person or session may be working in the same folder.
4. Start at [docs/README.md](../README.md) and follow links only as deep as your task needs:

| Work | Read |
|---|---|
| Planning or building any feature | [Features](../product/features/README.md), then the README of the part you are changing |
| Frontend | [frontend/README.md](../../frontend/README.md) |
| Backend | [backend/README.md](../../backend/README.md) |
| The client, their terms, or why something was decided | [Product](../product/README.md), [Decisions](../decisions/README.md), [Research](../research/README.md) |
| What is unclear or left to ask the client | [Open questions](../open-questions.md) |
| A change already planned | its folder in `openspec/changes/` |

**If they disagree:** [features/](../product/features/README.md) win. `frontend/` is a prototype, so its code and specs show what exists today, not what to build.

## While you work

1. **The docs are the source of truth.** Don't guess from code.
2. **Never invent information.** Mark your own ideas `[PROPOSED]` and ask. Put unknowns in [open questions](../open-questions.md). Never set `[CONFIRMED]` yourself: only the user's or the team's answer settles a question.
3. **Text tagged `[OPEN Qn]` is an assumption.** Say so before building on it.
4. **Keep the docs updated in the same change as the work**, without being asked ([what to update](docs-conventions.md#what-to-update)).
5. **Private details:** keep customer, tax and bank details, passwords and keys out of the docs, tests and outside services. The client's files in `docs/client/` hold real ones.
6. **Sharing:** others only see an update once it is in `main`. Tell the user when doc changes are not there yet, and offer to open a pull request.
