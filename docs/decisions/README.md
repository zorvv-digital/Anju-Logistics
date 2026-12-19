# Decisions log

> Up: [Start here](../README.md) · Related: [Open questions](../open-questions.md), [Docs conventions](../process/docs-conventions.md)

One file per decision, with who decided and when. Answers from the client are in [open questions](../open-questions.md#answered) and written into the features they affect.

| # | Decision | Decision status |
|---|---|---|
| [0001](0001-three-users.md) | Three users: admin, accountant, godown team | confirmed |
| [0002](0002-separate-steps.md) | LR, truck and bill are separate steps | confirmed |
| [0003](0003-one-truck-many-parties.md) | One truck carries LRs from many parties | confirmed |
| [0004](0004-reuse-cancelled-numbers.md) | Cancelled LR numbers are reused | mixed |
| [0005](0005-location-links-expire.md) | Each location link is new and expires the one before | confirmed |
| [0006](0006-pending-bill-on-assign.md) | Pending bill appears when the LR is assigned | confirmed |
| [0007](0007-freight-access.md) | Accountant and admin both handle freight | confirmed |
| [0008](0008-hosting.md) | Free hosting | mixed |
| [0009](0009-backend-fastapi.md) | Backend in FastAPI, one folder per feature | confirmed |
| [0010](0010-backend-on-hold.md) | Backend work is on hold until the open questions are clear | confirmed |
| [0011](0011-frontend-clean-up.md) | The frontend clean-up changes only the code | confirmed |
| [0012](0012-keep-docs-updated.md) | Every md file is kept up to date as we work | confirmed |
| [0013](0013-trip.md) | A trip holds freight, payments, deductions and locations | proposed |
| [0014](0014-no-amounts-on-godown-lr.md) | No amounts on the LR the godown prints | proposed |
| [0015](0015-bill-number-is-lr-number.md) | The bill number is the LR number | confirmed |
| [0016](0016-location-link-by-hand.md) | The location link is sent by hand | confirmed |

New decision: copy an existing file's format, use the next number and add it here. Only the user or the team can make something confirmed.
