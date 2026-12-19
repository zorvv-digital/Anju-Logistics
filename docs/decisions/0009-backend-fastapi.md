---
title: "0009: Backend in FastAPI, one folder per feature"
decision: confirmed
updated: 2026-12-19
---

# 0009: Backend in FastAPI, one folder per feature

> Up: [Decisions](README.md) · Related: [backend README](../../backend/README.md)

- `[CONFIRMED]` The backend uses FastAPI (Python), with one folder per feature (Ashwin, 2026-12-16, chosen from three options).
- Why: matches the frontend layout, and bills and trips can be added later without touching the rest.
- `[CONFIRMED]` The database will be the single source of truth, and all saving will go through the backend (Ashwin, 2026-12-16). The frontend already reads and saves only through `src/api/`, so the backend can replace `src/api/local/` later ([frontend README](../../frontend/README.md#how-saving-works)).
