---
title: Docs conventions
decision: confirmed
updated: 2026-12-19
---

# Docs conventions

> Up: [Process](README.md) · Related: [Agent rules](agent-rules.md), [0012 keep docs updated](../decisions/0012-keep-docs-updated.md)

## One entry point, read from the top down

Every reader, human or AI, starts at [docs/README.md](../README.md). Each level is short, summarises its area and links one level deeper:

| Level | File | Holds |
|---|---|---|
| 1 | `docs/README.md` | One line per area |
| 2 | `<area>/README.md` | A short summary of the area plus an index table |
| 3 | `<area>/<topic>.md` | One topic, kept short |
| 4 | `<area>/<topic>/...` | Deeper detail, only when a topic outgrows one short file |

Keep files short. When a file grows long, split it and move it one level down.

## Status markers

**Decision status:** has it been agreed?

| Marker | Meaning |
|---|---|
| `[CONFIRMED]` | The user, the team or the client said or approved it. Only they can make something confirmed |
| `[PROPOSED]` | A suggestion, often from Claude, waiting for the user's OK |
| `[OPEN Qn]` | Not decided. The text says what we assume for now, and Qn in [open questions](../open-questions.md) settles it |

Notes on client answers say which question they came from, such as "(Q8)". Observations from the client's files are marked "observed, not confirmed".

**Development status:** has it been built in the real app? Used for features.

| Marker | Meaning |
|---|---|
| `not-started` | Nothing built yet |
| `specced` | The OpenSpec proposal is approved and ready to build |
| `in-progress` | Being built |
| `done` | Built, tested, and the docs match the code |
| `blocked` | Waiting on something; the file says what |

Every topic file's frontmatter carries both:

```yaml
---
title: Short title
decision: confirmed | proposed | open | mixed
dev: not-started | specced | in-progress | done | blocked   # features only
updated: YYYY-MM-DD
---
```

## Linking rules

1. Each file's first line after the title is navigation: `> Up: [Parent](README.md) · Related: [...]`.
2. Use relative links only. Link to a section with `#anchor`.
3. Write each fact once and link to it everywhere else.
4. Link both ways. If A depends on B, B lists A under "Related".
5. File names use lowercase kebab-case. Decision files are numbered `NNNN-name.md`.

## What to update

Update the docs in the same change as the work. Before finishing, check whether anything you did or learned makes one of these out of date:

| File | Update it when |
|---|---|
| [product/](../product/README.md) | The flow, a feature, a user or a term changes. Update the feature's `dev` status as work moves |
| [product/](../product/README.md) or [research/](../research/README.md) | The user explains something about the client or the business. Note who said it and the date |
| [open-questions.md](../open-questions.md) | A question is answered, or something new is unclear. A new question gets the next Q number, and the text it affects gets an `[OPEN Qn]` tag |
| [decisions/](../decisions/README.md) | The user or the team decides something. Note who and the date |
| [plan/](../plan/README.md) | Work starts, finishes, pauses or changes direction, or an issue is found |
| [research/](../research/README.md) | Something new is learned from the client's files |
| `frontend/README.md`, `backend/README.md` | Commands, setup, folders or code rules change |
| `README.md` | A top-level folder is added, renamed or changes purpose |
| `openspec/changes/<name>/` | The plan changes or a task is finished |
| `AGENTS.md` | The flow in short, or a rule there, changes |

Change the `updated` date of each file you edit.

## When the client answers

1. Match each answer to its Q number. If an answer is partial or unclear, record what is known under the question, keep it open, and ask about the rest.
2. Rewrite the text tagged `[OPEN Qn]` to match the answer and mark it `[CONFIRMED]`. Search for `Qn`, as it may appear in several files.
3. Move the question to [Answered](../open-questions.md#answered) with the answer, who gave it and the date. Keep its number, and never reuse numbers.
