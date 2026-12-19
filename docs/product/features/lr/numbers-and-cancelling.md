---
title: LR numbers, cancelling and moving
decision: mixed
dev: not-started
updated: 2026-12-19
---

# LR numbers, cancelling and moving

> Up: [LRs](README.md) · Related: [0004 number reuse](../../../decisions/0004-reuse-cancelled-numbers.md), [Bills](../bills.md)

## LR numbers

- `[CONFIRMED]` The LR number is given automatically, separately for each company. Numbers keep counting up and never restart each year (Q13).
- `[CONFIRMED]` The app continues from the last used numbers: Anju Logistics 1050, Anju Roadways 3195, Anju Roadways Gujarat 120 (Q13). `[OPEN Q21]` What Anju Roadways Gujarat is.
- `[CONFIRMED]` No number may go missing. Every number is either used by an LR or kept as cancelled.

## Cancelling

- `[CONFIRMED]` An LR can be cancelled only before the truck leaves (Q4, client 2026-12-18).
- `[CONFIRMED]` Cancelling has two choices:
  - **Reuse the number:** the booking is dropped, and the number goes to the next new LR in that company. `[PROPOSED]` If several are free, the lowest is used first ([0004](../../../decisions/0004-reuse-cancelled-numbers.md)). Example: 990 and 991 exist and 990 is cancelled this way. The next LR is 990, and the one after it is 992.
  - **Skip the number:** the LR stays on record with its number and the status CANCELLED, and the number is never given out again.
- `[CONFIRMED]` An LR cancelled to reuse its number stays visible to everyone, but without its number, as that number now belongs to the next LR (Q8).
- `[OPEN Q4]` What happens to its bill, and who may cancel. For now: the bill is cancelled first.

## Moving to another truck

- `[CONFIRMED]` An LR can move to another truck, before or after it is loaded. This happens when the first truck takes another load or leaves for any reason. The LR keeps its number (client, 2026-12-18).
- The terms printed on the LR already allow this ([term 13](../../../research/lr-and-invoice-format.md#the-lr-back-terms-and-conditions)).
