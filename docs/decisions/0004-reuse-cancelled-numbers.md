---
title: "0004: Cancelled LR numbers are reused"
decision: mixed
updated: 2026-12-19
---

# 0004: Cancelled LR numbers are reused

> Up: [Decisions](README.md) · Related: [LRs](../product/features/lr/numbers-and-cancelling.md#lr-numbers)

- `[CONFIRMED]` A cancelled LR number is reused by the next new LR in the same company (Ashwin, 2026-12-16).
- Why: no number may go missing.
- `[CONFIRMED]` The client added a second kind of cancel (2026-12-18): keep the LR as CANCELLED and skip its number for good. Staff choose which kind ([cancelling](../product/features/lr/numbers-and-cancelling.md#cancelling)).
- `[PROPOSED]` When several numbers are free, the lowest is used first. Proposed by Claude. It fits Ashwin's example, which had only one cancelled number.
